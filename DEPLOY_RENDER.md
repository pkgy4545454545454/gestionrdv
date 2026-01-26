# Titelli Management - Déploiement Render

## 🔴 SOLUTION POUR L'ERREUR "Cannot find module 'ajv'"

### Méthode 1 : Forcer Node.js 18 (RECOMMANDÉ)

Dans **Render Dashboard** → votre Static Site → **Settings** → **Environment** :

Ajoutez cette variable d'environnement :
```
NODE_VERSION=18.20.4
```

⚠️ **IMPORTANT**: Après avoir ajouté la variable, cliquez sur **"Manual Deploy"** → **"Clear build cache & deploy"**

---

### Méthode 2 : Modifier le Build Command

Si la méthode 1 ne fonctionne pas, essayez de modifier le **Build Command** :

```bash
export NODE_VERSION=18.20.4 && npm install --legacy-peer-deps && npm run build
```

---

## Configuration Frontend (Static Site)

| Paramètre | Valeur |
|-----------|--------|
| Root Directory | `frontend` |
| Build Command | `npm install --legacy-peer-deps && npm run build` |
| Publish Directory | `build` |

### Variables d'environnement Frontend
```
NODE_VERSION=18.20.4
REACT_APP_BACKEND_URL=https://votre-backend.onrender.com
```

---

## Configuration Backend (Web Service)

| Paramètre | Valeur |
|-----------|--------|
| Root Directory | `backend` |
| Runtime | Python 3 |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn server:app --host 0.0.0.0 --port $PORT` |

### Variables d'environnement Backend
```
MONGO_URL=mongodb+srv://prankgy:Minijetaime1996@cluster0.kwjifsg.mongodb.net/gestionrdv?retryWrites=true&w=majority&appName=Cluster0
DB_NAME=gestionrdv
JWT_SECRET=salesflow_pro_secret_key_2024_secure
CORS_ORIGINS=*
```

---

## Comptes de test

- **Manager**: bruno@salesflow.ch / bruno123
- **Commercial**: test.commercial@test.com / test1234
