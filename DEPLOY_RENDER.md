# Titelli Management

Système de gestion commerciale complet.

## Déploiement sur Render

### Backend (FastAPI)

1. Créer un nouveau "Web Service" sur Render
2. Connecter le repo GitHub
3. Configuration:
   - **Root Directory**: `backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn server:app --host 0.0.0.0 --port $PORT`

4. Variables d'environnement:
   ```
   MONGO_URL=mongodb+srv://prankgy:Minijetaime1996@cluster0.kwjifsg.mongodb.net/gestionrdv?retryWrites=true&w=majority&appName=Cluster0
   DB_NAME=gestionrdv
   JWT_SECRET=salesflow_pro_secret_key_2024_secure
   CORS_ORIGINS=*
   ```

### Frontend (React)

1. Créer un nouveau "Static Site" sur Render
2. Connecter le repo GitHub
3. Configuration:
   - **Root Directory**: `frontend`
   - **Build Command**: `yarn install && SKIP_PREFLIGHT_CHECK=true yarn build`
   - **Publish Directory**: `build`

4. Variables d'environnement:
   ```
   REACT_APP_BACKEND_URL=https://votre-backend.onrender.com
   SKIP_PREFLIGHT_CHECK=true
   ```

### ⚠️ IMPORTANT - Problèmes npm

Si Render utilise npm par défaut et que vous avez des erreurs de dépendances, ajoutez ceci dans les variables d'environnement du frontend :

```
NPM_CONFIG_LEGACY_PEER_DEPS=true
```

Ou forcez l'utilisation de yarn en ajoutant un fichier `.nvmrc` avec le contenu `18` à la racine du projet frontend.

## Comptes de test

- **Manager**: bruno@salesflow.ch / bruno123
- **Commercial**: commercial@test.com / commercial123
