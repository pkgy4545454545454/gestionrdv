# Titelli Management

Système de gestion commerciale complet.

## Déploiement sur Render

### ⚠️ IMPORTANT: Version de Node.js

Render utilise Node.js v22 par défaut, ce qui cause des erreurs. **Vous devez spécifier Node.js 18**.

---

### Backend (FastAPI)

1. Créer un nouveau **"Web Service"** sur Render
2. Connecter votre repo GitHub
3. **Configuration:**
   - **Root Directory**: `backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn server:app --host 0.0.0.0 --port $PORT`

4. **Variables d'environnement** (dans Settings > Environment):
   ```
   MONGO_URL=mongodb+srv://prankgy:Minijetaime1996@cluster0.kwjifsg.mongodb.net/gestionrdv?retryWrites=true&w=majority&appName=Cluster0
   DB_NAME=gestionrdv
   JWT_SECRET=salesflow_pro_secret_key_2024_secure
   CORS_ORIGINS=*
   ```

---

### Frontend (React)

1. Créer un nouveau **"Static Site"** sur Render
2. Connecter votre repo GitHub
3. **Configuration:**
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install --legacy-peer-deps && npm run build`
   - **Publish Directory**: `build`

4. **⚠️ IMPORTANT - Spécifier la version de Node.js:**
   - Dans **Settings > Environment**, ajoutez:
   ```
   NODE_VERSION=18.20.4
   ```

5. **Variables d'environnement:**
   ```
   REACT_APP_BACKEND_URL=https://votre-backend.onrender.com
   NODE_VERSION=18.20.4
   ```

   > Remplacez `votre-backend.onrender.com` par l'URL de votre service backend Render.

---

## Résolution de l'erreur "Cannot find module 'ajv/dist/compile/codegen'"

Cette erreur est causée par Node.js v22. Pour la corriger:

1. Allez dans **Settings > Environment** de votre Static Site
2. Ajoutez la variable: `NODE_VERSION=18.20.4`
3. Redéployez manuellement

---

## Comptes de test

- **Manager**: bruno@salesflow.ch / bruno123
- **Commercial**: test.commercial@test.com / test1234

---

## Structure du projet

```
/
├── backend/          # API FastAPI
│   ├── server.py
│   ├── requirements.txt
│   └── .env
└── frontend/         # Application React
    ├── src/
    ├── package.json
    └── .nvmrc         # Version Node.js
```
