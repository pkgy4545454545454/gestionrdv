import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import RdvTelephoniquePage from './pages/RdvTelephoniquePage';
import RdvClientPage from './pages/RdvClientPage';
import PerformancesPage from './pages/PerformancesPage';
import ObjectifsPage from './pages/ObjectifsPage';
import SuggestionsPage from './pages/SuggestionsPage';
import MessageriePage from './pages/MessageriePage';
import ComptesRendusPage from './pages/ComptesRendusPage';
import DocumentsPage from './pages/DocumentsPage';
import FormationsPage from './pages/FormationsPage';
import ClientsPotentielsPage from './pages/ClientsPotentielsPage';
import JoinVisioPage from './pages/JoinVisioPage';

// Manager Pages
import ManagerDashboard from './pages/manager/ManagerDashboard';
import InscriptionsPage from './pages/manager/InscriptionsPage';
import CommerciauxPage from './pages/manager/CommerciauxPage';
import ManagerPerformancesPage from './pages/manager/ManagerPerformancesPage';
import ReprisesPage from './pages/manager/ReprisesPage';
import ManagerComptesRendusPage from './pages/manager/ManagerComptesRendusPage';

// Protected Route Component
const ProtectedRoute = ({ children, requireManager = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireManager && user.poste !== 'manager') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Redirect based on role
const RoleBasedRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.poste === 'manager') {
    return <Navigate to="/manager" replace />;
  }

  return <Navigate to="/dashboard" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/visio/:roomId" element={<JoinVisioPage />} />

      {/* Role-based redirect from root */}
      <Route path="/" element={<RoleBasedRedirect />} />

      {/* Commercial Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rdv-telephonique"
        element={
          <ProtectedRoute>
            <RdvTelephoniquePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rdv-client"
        element={
          <ProtectedRoute>
            <RdvClientPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/performances"
        element={
          <ProtectedRoute>
            <PerformancesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/objectifs"
        element={
          <ProtectedRoute>
            <ObjectifsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/suggestions"
        element={
          <ProtectedRoute>
            <SuggestionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/messagerie"
        element={
          <ProtectedRoute>
            <MessageriePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/comptes-rendus"
        element={
          <ProtectedRoute>
            <ComptesRendusPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/documents"
        element={
          <ProtectedRoute>
            <DocumentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/formations"
        element={
          <ProtectedRoute>
            <FormationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/clients-potentiels"
        element={
          <ProtectedRoute>
            <ClientsPotentielsPage />
          </ProtectedRoute>
        }
      />

      {/* Manager Routes */}
      <Route
        path="/manager"
        element={
          <ProtectedRoute requireManager>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/inscriptions"
        element={
          <ProtectedRoute requireManager>
            <InscriptionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/commerciaux"
        element={
          <ProtectedRoute requireManager>
            <CommerciauxPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/rdv-telephonique"
        element={
          <ProtectedRoute requireManager>
            <RdvTelephoniquePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/planning"
        element={
          <ProtectedRoute requireManager>
            <RdvClientPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/performances"
        element={
          <ProtectedRoute requireManager>
            <ManagerPerformancesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/reprises"
        element={
          <ProtectedRoute requireManager>
            <ReprisesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/objectifs"
        element={
          <ProtectedRoute requireManager>
            <ObjectifsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/comptes-rendus"
        element={
          <ProtectedRoute requireManager>
            <ManagerComptesRendusPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/documents"
        element={
          <ProtectedRoute requireManager>
            <DocumentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/formations"
        element={
          <ProtectedRoute requireManager>
            <FormationsPage />
          </ProtectedRoute>
        }
      />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" richColors />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
