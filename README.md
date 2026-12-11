Titelli Management
Plateforme Full-Stack de gestion commerciale, de pilotage des équipes et de suivi de la relation client.

Titelli Management centralise les rendez-vous, les prospects, les objectifs, les performances et la communication interne dans une interface web dédiée aux commerciaux et aux managers.
Fonctionnalités
Espace commercial
- Tableau de bord et indicateurs d'activité.
- Gestion des rendez-vous téléphoniques et des rendez-vous clients.
- Rendez-vous en visioconférence avec génération de liens Jitsi Meet.
- Gestion et partage des clients potentiels.
- Suivi des objectifs et des performances individuelles.
- Rédaction et consultation des comptes rendus.
- Messagerie interne et acceptation ou refus des missions.
- Suggestions commerciales, documents, formations et notifications.
Espace manager
- Tableau de bord de pilotage commercial.
- Validation des inscriptions et gestion des commerciaux.
- Consultation des performances de l'équipe et des comptes rendus.
- Suivi des rendez-vous non conclus et gestion des reprises.
- Gestion des objectifs, missions et suggestions.
Intégrations
- API REST préfixée par /api.
- Authentification JWT, mots de passe hachés et accès différenciés par rôle.
- Webhook Titelli (POST /api/webhook/titelli).
- Visioconférence via Jitsi Meet et page de participation dédiée.
L'action d'envoi du lien de visioconférence enregistre son statut ; l'envoi réel par e-mail ou SMS n'est pas implémenté dans le backend fourni.

Stack technique
Couche	Technologies
Frontend	React 19, React Router 6, CRACO
Interface	Tailwind CSS 3, Radix UI, Lucide React, Sonner
Graphiques	Recharts
Backend	Python 3.11, FastAPI, Uvicorn, Pydantic
Base de données	MongoDB, Motor
Communication HTTP	API REST, Axios
Déploiement	Render, Yarn, configuration render.yaml


Architecture
gestionrdv/
├── backend/
│   ├── server.py          # API, modèles et logique métier
│   ├── requirements.txt  # Dépendances Python
│   ├── runtime.txt       # Version Python
│   └── Procfile
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.js        # Routage et protection des pages
│   │   ├── components/   # Composants réutilisables
│   │   ├── context/      # Authentification
│   │   └── pages/        # Interfaces commerciales et managers
│   ├── package.json
│   └── render-build.sh
├── backend_test.py
├── render.yaml
├── DEPLOY_RENDER.md
└── README.md
Installation locale
Prérequis
- Python 3.11
- Node.js 20 ou supérieur
- Yarn 1.22.x
- MongoDB local ou MongoDB Atlas
1. Backend
Depuis la racine du projet :
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Sous Linux/macOS, utiliser source .venv/bin/activate pour activer l'environnement.

Créer backend/.env :
MONGO_URL=mongodb://localhost:27017
DB_NAME=gestionrdv
JWT_SECRET=remplacer_par_une_cle_aleatoire_longue
CORS_ORIGINS=http://localhost:3000
Générer une clé JWT aléatoire avec python -c "import secrets; print(secrets.token_hex(32))".

Démarrer le serveur :
uvicorn server:app --host 127.0.0.1 --port 8001 --reload
- API : http://localhost:8001/api
- Documentation interactive : http://localhost:8001/docs
2. Frontend
Dans un deuxième terminal, depuis la racine du projet :
cd frontend
npm install -g yarn@1.22.22
yarn install
Créer frontend/.env :
REACT_APP_BACKEND_URL=http://localhost:8001
Démarrer React :
yarn start
Ouvrir http://localhost:3000.
3. Accès utilisateur
Les nouvelles inscriptions sont soumises à validation par un manager. Une base MongoDB vide nécessite donc de provisionner un premier compte manager validé de manière sécurisée avant de pouvoir valider les autres comptes.
Principaux endpoints API
Méthode	Route	Fonction
POST	/api/auth/register	Inscription
POST	/api/auth/login	Connexion
GET	/api/auth/me	Profil connecté
GET	/api/dashboard/stats	Statistiques
GET / POST	/api/rdv-telephonique	Rendez-vous téléphoniques
GET / POST	/api/rdv-client	Rendez-vous clients
GET / POST	/api/objectifs	Objectifs
GET / POST	/api/comptes-rendus	Comptes rendus
GET / POST	/api/messages	Messagerie
GET / POST	/api/suggestions	Suggestions
GET / POST	/api/documents	Documents
GET / POST	/api/formations	Formations
GET / POST	/api/clients-potentiels	Prospects
GET	/api/performances	Performances
GET	/api/notifications	Notifications
POST	/api/webhook/titelli	Intégration Titelli


Compilation et déploiement
Frontend
cd frontend
yarn install
yarn build
Les fichiers de production sont générés dans frontend/build/.
Render
Créer deux services distincts :
Paramètre	Backend (Web Service)	Frontend (Static Site)
Root Directory	backend	frontend
Build Command	pip install -r requirements.txt	yarn install && yarn build
Start Command	uvicorn server:app --host 0.0.0.0 --port $PORT	—
Publish Directory	—	build


Configurer MONGO_URL, DB_NAME, JWT_SECRET et CORS_ORIGINS côté backend, puis REACT_APP_BACKEND_URL avec l'URL HTTPS du backend côté frontend, avant compilation. Le fichier render.yaml fourni doit être complété avec les variables manquantes. Configurer également une réécriture des routes SPA vers /index.html sur l'hébergement frontend.

GitHub Pages peut héberger uniquement le frontend compilé, avec adaptation du chemin de base et du routage React. Le backend FastAPI et MongoDB doivent être hébergés séparément.
Sécurité et mise en production
- Ne jamais publier les fichiers .env, les URI MongoDB privées ou les clés JWT.
- Remplacer les secrets de démonstration et les identifiants exposés dans les anciennes documentations, y compris dans l'historique Git.
- Restreindre les origines CORS au domaine frontend autorisé.
- Activer HTTPS et vérifier les autorisations de chaque endpoint.
- Sécuriser le webhook Titelli : la vérification du secret est commentée dans le code fourni.
- Vérifier les droits d'accès aux documents et aux informations clients avant toute exploitation réelle.
Tests
Le dépôt contient backend_test.py ainsi qu'une commande de test frontend (yarn test). Configurer un environnement de test isolé avant de lancer les tests.
