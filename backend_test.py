#!/usr/bin/env python3
"""
Backend API Testing for SalesFlow Pro CRM System
Tests all endpoints with proper authentication and data validation
"""

import requests
import sys
import json
from datetime import datetime, timedelta
import uuid

class SalesFlowAPITester:
    def __init__(self, base_url="https://salonpro-scheduler.preview.emergentagent.com"):
        self.base_url = base_url
        self.manager_token = None
        self.commercial_token = None
        self.manager_user = None
        self.commercial_user = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.test_results = []

    def log_test(self, name, success, details="", error=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {error}")
            self.failed_tests.append({"name": name, "error": error, "details": details})
        
        self.test_results.append({
            "name": name,
            "success": success,
            "details": details,
            "error": error
        })

    def make_request(self, method, endpoint, data=None, token=None, expected_status=200):
        """Make HTTP request with proper headers"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            
            success = response.status_code == expected_status
            return success, response.json() if response.content else {}, response.status_code
            
        except requests.exceptions.RequestException as e:
            return False, {}, f"Request failed: {str(e)}"
        except json.JSONDecodeError:
            return False, {}, f"Invalid JSON response"

    def test_manager_login(self):
        """Test manager login"""
        success, response, status = self.make_request(
            'POST', 'auth/login',
            {"email": "manager@test.com", "code_connexion": "manager123"}
        )
        
        if success and 'token' in response:
            self.manager_token = response['token']
            self.manager_user = response['user']
            self.log_test("Manager Login", True, f"Logged in as {response['user']['prenom']}")
            return True
        else:
            self.log_test("Manager Login", False, "", f"Status: {status}, Response: {response}")
            return False

    def test_commercial_login(self):
        """Test commercial login"""
        success, response, status = self.make_request(
            'POST', 'auth/login',
            {"email": "commercial@test.com", "code_connexion": "commercial123"}
        )
        
        if success and 'token' in response:
            self.commercial_token = response['token']
            self.commercial_user = response['user']
            self.log_test("Commercial Login", True, f"Logged in as {response['user']['prenom']}")
            return True
        else:
            self.log_test("Commercial Login", False, "", f"Status: {status}, Response: {response}")
            return False

    def test_user_registration(self):
        """Test new user registration"""
        test_email = f"test_{datetime.now().strftime('%H%M%S')}@test.com"
        user_data = {
            "email": test_email,
            "nom": "Test",
            "prenom": "User",
            "telephone": "+41123456789",
            "adresse": "Test Address, Geneva",
            "date_naissance": "1990-01-01",
            "poste": "commercial",
            "type_contrat": "CDI",
            "code_connexion": "testpass123"
        }
        
        success, response, status = self.make_request('POST', 'auth/register', user_data)
        self.log_test("User Registration", success, f"Email: {test_email}", 
                     "" if success else f"Status: {status}, Response: {response}")

    def test_get_current_user(self):
        """Test getting current user info"""
        if not self.commercial_token:
            self.log_test("Get Current User", False, "", "No commercial token available")
            return
            
        success, response, status = self.make_request('GET', 'auth/me', token=self.commercial_token)
        self.log_test("Get Current User", success, f"User: {response.get('prenom', 'Unknown')}", 
                     "" if success else f"Status: {status}")

    def test_rdv_telephonique_crud(self):
        """Test RDV Téléphonique CRUD operations"""
        if not self.commercial_token:
            self.log_test("RDV Téléphonique CRUD", False, "", "No commercial token")
            return

        # Create RDV
        rdv_data = {
            "date": datetime.now().strftime("%Y-%m-%d"),
            "heure": "14:00",
            "produit_service": "Standard",
            "domaine_activite": "Informatique",
            "nom_entreprise": "Test Company SA",
            "personne_contact": "Jean Dupont",
            "adresse": "Rue de Test 123, Geneva",
            "numero": "+41123456789",
            "rdv_pris": False,
            "commentaires": "Test call for API validation"
        }
        
        success, response, status = self.make_request('POST', 'rdv-telephonique', rdv_data, self.commercial_token, 201)
        if success:
            rdv_id = response.get('id')
            self.log_test("Create RDV Téléphonique", True, f"ID: {rdv_id}")
            
            # Get RDV
            success, _, status = self.make_request('GET', 'rdv-telephonique', token=self.commercial_token)
            self.log_test("Get RDV Téléphonique", success, "", "" if success else f"Status: {status}")
            
            # Update RDV
            rdv_data['rdv_pris'] = True
            rdv_data['commentaires'] = "Updated: RDV obtained successfully"
            success, _, status = self.make_request('PUT', f'rdv-telephonique/{rdv_id}', rdv_data, self.commercial_token)
            self.log_test("Update RDV Téléphonique", success, "", "" if success else f"Status: {status}")
            
            # Delete RDV
            success, _, status = self.make_request('DELETE', f'rdv-telephonique/{rdv_id}', token=self.commercial_token)
            self.log_test("Delete RDV Téléphonique", success, "", "" if success else f"Status: {status}")
        else:
            self.log_test("Create RDV Téléphonique", False, "", f"Status: {status}, Response: {response}")

    def test_rdv_client_crud(self):
        """Test RDV Client CRUD operations"""
        if not self.commercial_token:
            self.log_test("RDV Client CRUD", False, "", "No commercial token")
            return

        # Create RDV Client
        rdv_data = {
            "date_rdv": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d"),
            "heure_rdv": "10:00",
            "produit_service": "Standard",
            "domaine_activite": "Restauration",
            "nom_entreprise": "Restaurant Test",
            "personne_contact": "Marie Martin",
            "adresse": "Avenue Test 456, Lausanne",
            "numero": "+41987654321",
            "conclu": False,
            "commentaires": "Initial client meeting scheduled"
        }
        
        success, response, status = self.make_request('POST', 'rdv-client', rdv_data, self.commercial_token, 201)
        if success:
            rdv_id = response.get('id')
            self.log_test("Create RDV Client", True, f"ID: {rdv_id}")
            
            # Get RDV Client
            success, _, status = self.make_request('GET', 'rdv-client', token=self.commercial_token)
            self.log_test("Get RDV Client", success, "", "" if success else f"Status: {status}")
            
            # Update RDV Client (mark as concluded)
            rdv_data['conclu'] = True
            rdv_data['montant'] = 2500.0
            rdv_data['commentaires'] = "Meeting successful, contract signed"
            success, _, status = self.make_request('PUT', f'rdv-client/{rdv_id}', rdv_data, self.commercial_token)
            self.log_test("Update RDV Client", success, "", "" if success else f"Status: {status}")
            
            # Delete RDV Client
            success, _, status = self.make_request('DELETE', f'rdv-client/{rdv_id}', token=self.commercial_token)
            self.log_test("Delete RDV Client", success, "", "" if success else f"Status: {status}")
        else:
            self.log_test("Create RDV Client", False, "", f"Status: {status}, Response: {response}")

    def test_messaging_system(self):
        """Test messaging system"""
        if not self.commercial_token:
            self.log_test("Messaging System", False, "", "No commercial token")
            return

        # Send message to team
        message_data = {
            "group_type": "equipe",
            "content": "Test message from API testing",
            "is_mission": False
        }
        
        success, response, status = self.make_request('POST', 'messages', message_data, self.commercial_token, 201)
        if success:
            self.log_test("Send Team Message", True, f"Message ID: {response.get('id')}")
            
            # Get messages
            success, _, status = self.make_request('GET', 'messages?group_type=equipe', token=self.commercial_token)
            self.log_test("Get Team Messages", success, "", "" if success else f"Status: {status}")
        else:
            self.log_test("Send Team Message", False, "", f"Status: {status}, Response: {response}")

    def test_manager_mission(self):
        """Test manager sending mission"""
        if not self.manager_token:
            self.log_test("Manager Mission", False, "", "No manager token")
            return

        mission_data = {
            "group_type": "manager",
            "content": "Pouvez-vous prospecter aujourd'hui par téléphone ?",
            "is_mission": True,
            "mission_category": "prospection_telephone"
        }
        
        success, response, status = self.make_request('POST', 'messages', mission_data, self.manager_token, 201)
        self.log_test("Manager Send Mission", success, f"Mission ID: {response.get('id')}" if success else "", 
                     "" if success else f"Status: {status}, Response: {response}")

    def test_performances_api(self):
        """Test performance tracking"""
        if not self.commercial_token:
            self.log_test("Performance API", False, "", "No commercial token")
            return

        today = datetime.now().strftime("%Y-%m-%d")
        success, response, status = self.make_request(
            'GET', f'performances?date_start={today}&date_end={today}', 
            token=self.commercial_token
        )
        
        if success:
            self.log_test("Get Performances", True, f"RDV Tel: {response.get('rdv_telephonique', {}).get('total', 0)}")
        else:
            self.log_test("Get Performances", False, "", f"Status: {status}")

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        if not self.commercial_token:
            self.log_test("Dashboard Stats", False, "", "No commercial token")
            return

        success, response, status = self.make_request('GET', 'dashboard/stats', token=self.commercial_token)
        self.log_test("Dashboard Stats", success, 
                     f"Today RDV: {response.get('rdv_today', 0)}" if success else "", 
                     "" if success else f"Status: {status}")

    def test_static_data_endpoints(self):
        """Test static data endpoints"""
        endpoints = [
            ('products-services', 'Products/Services'),
            ('domaines-activite', 'Activity Domains'),
            ('mission-templates', 'Mission Templates')
        ]
        
        for endpoint, name in endpoints:
            success, response, status = self.make_request('GET', endpoint)
            self.log_test(f"Get {name}", success, 
                         f"Count: {len(response) if isinstance(response, list) else 'N/A'}" if success else "", 
                         "" if success else f"Status: {status}")

    def test_manager_only_endpoints(self):
        """Test manager-only endpoints"""
        if not self.manager_token:
            self.log_test("Manager Endpoints", False, "", "No manager token")
            return

        # Test pending users
        success, response, status = self.make_request('GET', 'users/pending', token=self.manager_token)
        self.log_test("Get Pending Users", success, 
                     f"Pending: {len(response) if isinstance(response, list) else 0}" if success else "", 
                     "" if success else f"Status: {status}")

        # Test all performances
        success, response, status = self.make_request('GET', 'performances/all', token=self.manager_token)
        self.log_test("Get All Performances", success, 
                     f"Users: {len(response) if isinstance(response, list) else 0}" if success else "", 
                     "" if success else f"Status: {status}")

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting SalesFlow Pro API Tests...")
        print(f"📡 Testing against: {self.base_url}")
        print("=" * 60)

        # Authentication tests
        print("\n🔐 Authentication Tests")
        if not self.test_manager_login():
            print("⚠️  Manager login failed - some tests will be skipped")
        
        if not self.test_commercial_login():
            print("⚠️  Commercial login failed - some tests will be skipped")

        # User management
        print("\n👥 User Management Tests")
        self.test_user_registration()
        self.test_get_current_user()

        # Core functionality
        print("\n📞 RDV Téléphonique Tests")
        self.test_rdv_telephonique_crud()

        print("\n📅 RDV Client Tests")
        self.test_rdv_client_crud()

        print("\n💬 Messaging Tests")
        self.test_messaging_system()
        self.test_manager_mission()

        # Analytics and data
        print("\n📊 Analytics Tests")
        self.test_performances_api()
        self.test_dashboard_stats()

        # Static data
        print("\n📋 Static Data Tests")
        self.test_static_data_endpoints()

        # Manager features
        print("\n👔 Manager Features Tests")
        self.test_manager_only_endpoints()

        # Results
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print(f"\n❌ Failed Tests ({len(self.failed_tests)}):")
            for test in self.failed_tests:
                print(f"  • {test['name']}: {test['error']}")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"\n✨ Success Rate: {success_rate:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = SalesFlowAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    results = {
        "timestamp": datetime.now().isoformat(),
        "total_tests": tester.tests_run,
        "passed_tests": tester.tests_passed,
        "failed_tests": len(tester.failed_tests),
        "success_rate": (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
        "test_details": tester.test_results,
        "failed_details": tester.failed_tests
    }
    
    with open('/app/test_reports/backend_api_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())