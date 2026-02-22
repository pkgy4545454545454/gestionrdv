#!/bin/bash
# Script de build pour Render - DOIT utiliser Yarn

set -e

echo "=== Installation de Yarn ==="
npm install -g yarn

echo "=== Nettoyage des anciens node_modules ==="
rm -rf node_modules package-lock.json

echo "=== Installation des dépendances avec Yarn ==="
yarn install --ignore-engines

echo "=== Build de l'application ==="
SKIP_PREFLIGHT_CHECK=true yarn build

echo "=== Build terminé avec succès! ==="
