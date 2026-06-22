#!/usr/bin/env bash
# Restaure la derniere version stable (SHA passe en argument) apres un deploiement rate.
set -euo pipefail

SHA="${1:?Usage: restaurer.sh <sha_stable>}"
RACINE="$(cd "$(dirname "$0")/.." && pwd)"

echo "Retour arrière vers la version stable ${SHA}."
cd "${RACINE}/.."

git checkout "${SHA}" -- bloc1-frontend bloc2-backend bloc3-framework bloc5-devops

cd "${RACINE}"
docker compose build
docker compose up -d

echo "Restauration terminée : version ${SHA} de nouveau en service."
