# SalesFlow Pro - Product Requirements Document

## Original Problem Statement
Système de gestion commerciale complet inspiré de salonkee.ch pour une équipe de commerciaux et managers avec:
- Gestion des RDV téléphoniques et clients
- Planning avec filtres (jour/semaine/mois/année)
- Espace performances
- Documents et formations
- Messagerie (groupe équipe + groupe manager + missions)
- Suggestions de RDV entre collègues
- Objectifs (journaliers et mensuels)
- Comptes rendus journaliers
- Espace clients potentiels
- Espace Manager complet avec validation des inscriptions

## Architecture
- **Frontend**: React 19 + Tailwind CSS + shadcn/ui
- **Backend**: FastAPI (Python)
- **Database**: MongoDB Atlas (gestionrdv)
- **Authentication**: JWT avec code personnel

## User Personas
1. **Commercial**: Gère ses RDV, objectifs, performances
2. **Manager**: Supervise l'équipe, valide inscriptions, redistribue RDV

## Core Requirements (Static)
- [x] Authentification par email + code personnel
- [x] Deux rôles: Commercial et Manager
- [x] Gestion complète des RDV téléphoniques et clients
- [x] Système de filtres temporels
- [x] Messagerie avec groupes et missions
- [x] Notifications animées (rond vert)
- [x] Interface type WhatsApp pour les listes

## What's Been Implemented (January 24, 2026)

### Backend (FastAPI)
- Authentication (register, login, JWT)
- Users management (CRUD, validation)
- RDV Téléphoniques (CRUD, filtres)
- RDV Clients (CRUD, filtres)
- Objectifs (journaliers, mensuels)
- Comptes rendus
- Messagerie (groupes, missions)
- Suggestions RDV
- Documents
- Formations
- Clients potentiels
- Performances (avec calcul commissions)
- Notifications

### Frontend (React)
- Page de connexion avec onglets
- Dashboard Commercial
- Dashboard Manager
- Toutes les pages de gestion
- Messagerie avec groupes
- Design style salonkee.ch
- Notifications animées

## Test Credentials
- Manager: manager@test.com / manager123
- Commercial: commercial@test.com / commercial123

## Prioritized Backlog

### P0 (Critical) - DONE
- [x] Authentication system
- [x] RDV management
- [x] User management

### P1 (Important) - DONE
- [x] Messaging system
- [x] Performance tracking
- [x] Manager dashboard

### P2 (Nice to have)
- [ ] PDF export for reports
- [ ] Email notifications
- [ ] Calendar sync
- [ ] Mobile responsive improvements
- [ ] Dark mode

## Next Tasks
1. Add email notifications for new inscriptions
2. Implement file upload for documents
3. Add calendar view for RDV
4. Improve mobile responsiveness
5. Add export PDF for comptes rendus
