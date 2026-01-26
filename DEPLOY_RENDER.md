# Titelli Management - Déploiement Render

## Configuration Frontend (Static Site)

| Paramètre | Valeur |
|-----------|--------|
| **Root Directory** | `frontend` |
| **Build Command** | `npm install --legacy-peer-deps && npm run build` |
| **Publish Directory** | `build` |

### Variables d'environnement Frontend
```
REACT_APP_BACKEND_URL=https://votre-backend.onrender.com
```

> ⚠️ Remplacez `votre-backend.onrender.com` par l'URL réelle de votre backend Render.

---

## Configuration Backend (Web Service)

| Paramètre | Valeur |
|-----------|--------|
| **Root Directory** | `backend` |
| **Runtime** | Python 3 |
| **Build Command** | `pip install -r requirements.txt` |
| **Start Command** | `uvicorn server:app --host 0.0.0.0 --port $PORT` |

### Variables d'environnement Backend
```
MONGO_URL=mongodb+srv://prankgy:Minijetaime1996@cluster0.kwjifsg.mongodb.net/gestionrdv?retryWrites=true&w=majority&appName=Cluster0
DB_NAME=gestionrdv
JWT_SECRET=salesflow_pro_secret_key_2024_secure
CORS_ORIGINS=*
```

---

## Étapes de déploiement

### 1. Déployer le Backend d'abord
1. Créez un nouveau **Web Service** sur Render
2. Connectez votre repository GitHub
3. Configurez selon les paramètres ci-dessus
4. Attendez que le déploiement soit terminé
5. **Notez l'URL** du service (ex: `https://titelli-backend.onrender.com`)

### 2. Déployer le Frontend
1. Créez un nouveau **Static Site** sur Render
2. Connectez le même repository GitHub
3. Dans **Environment**, ajoutez :
   - `REACT_APP_BACKEND_URL` = URL de votre backend (étape 1)
4. Configurez le **Build Command** et **Publish Directory**
5. Déployez

---

## Comptes de test

- **Manager**: bruno@salesflow.ch / bruno123
- **Commercial**: test.commercial@test.com / test1234

---

## Problème résolu

Le script `scripts/fix-deps.js` corrige automatiquement les conflits de dépendances `ajv` qui causaient l'erreur :
```
Error: Cannot find module 'ajv/dist/compile/codegen'
```

Ce script est exécuté automatiquement lors de l'installation (`postinstall`) et avant le build.
