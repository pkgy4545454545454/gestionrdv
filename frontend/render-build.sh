#!/bin/bash
# Script de build pour Render

set -e

echo "=== Node version ==="
node --version

echo "=== Installation Yarn ==="
npm install -g yarn

echo "=== Clean install ==="
rm -rf node_modules package-lock.json

echo "=== Yarn install ==="
yarn install --ignore-engines

echo "=== Build ==="
SKIP_PREFLIGHT_CHECK=true yarn build

echo "=== Done ==="
