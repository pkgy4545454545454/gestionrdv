#!/bin/bash
# Script de build pour Render - Force l'utilisation de Yarn

# Installer yarn si nécessaire
if ! command -v yarn &> /dev/null; then
    npm install -g yarn
fi

# Supprimer les anciennes dépendances si elles existent
rm -rf node_modules

# Installer avec yarn
yarn install --frozen-lockfile || yarn install

# Supprimer les node_modules imbriqués problématiques
rm -rf node_modules/fork-ts-checker-webpack-plugin/node_modules

# Build
SKIP_PREFLIGHT_CHECK=true yarn build
