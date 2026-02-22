# Titelli Management

Système de gestion commerciale complet.

## Déploiement sur Render

### ⚠️ IMPORTANT - Utiliser Yarn obligatoirement

Ce projet DOIT être buildé avec **Yarn** (pas npm). Le fichier `yarn.lock` garantit la compatibilité des dépendances.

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
   - **Build Command**: `chmod +x render-build.sh && ./render-build.sh`
   - **Publish Directory**: `build`

4. Variables d'environnement:
   ```
   REACT_APP_BACKEND_URL=https://votre-backend.onrender.com
   SKIP_PREFLIGHT_CHECK=true
   ```

### Alternative - Build Command direct

Si le script ne fonctionne pas, utilisez ce Build Command :

```
npm install -g yarn && rm -rf node_modules package-lock.json && yarn install --ignore-engines && SKIP_PREFLIGHT_CHECK=true yarn build
```

## Comptes de test

- **Manager**: bruno@salesflow.ch / bruno123
- **Commercial**: commercial@test.com / commercial123
