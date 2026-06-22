#!/usr/bin/env bash
# Deploie la version correspondant au SHA passe en argument.
# Reconstruit les images puis relance la pile Docker.
set -euo pipefail

SHA="${1:?Usage: deployer.sh <sha>}"
RACINE="$(cd "$(dirname "$0")/.." && pwd)"

echo "Déploiement de la version ${SHA}."
cd "${RACINE}"

docker compose build
docker compose up -d

echo "Version ${SHA} en service."
