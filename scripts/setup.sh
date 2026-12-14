#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
printf '\nMediMind AI - Local Setup\n'
command -v docker >/dev/null 2>&1 || { echo "Docker is required: https://docs.docker.com/get-started/get-docker/"; exit 1; }
docker compose version >/dev/null 2>&1 || { echo "Docker Compose v2 is required."; exit 1; }
docker info >/dev/null 2>&1 || { echo "Docker is not running. Start Docker and retry."; exit 1; }
if [[ ! -f .env ]]; then
  cp .env.example .env
  JWT_SECRET="$(openssl rand -hex 32)"
  DB_PASSWORD="$(openssl rand -hex 32)"
  if [[ -z "$JWT_SECRET" || -z "$DB_PASSWORD" ]]; then echo "Could not generate secrets. Install OpenSSL."; exit 1; fi
  if [[ "$OSTYPE" == darwin* ]]; then
    sed -i '' "s|^JWT_SECRET=.*|JWT_SECRET=$JWT_SECRET|" .env
    sed -i '' "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$DB_PASSWORD|" .env
  else
    sed -i "s|^JWT_SECRET=.*|JWT_SECRET=$JWT_SECRET|" .env
    sed -i "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$DB_PASSWORD|" .env
  fi
  echo "Created .env with fresh local secrets."
else echo "Using existing .env; current settings are preserved."; fi
read -r -p "Gemini API key (press Enter to configure AI later): " API_KEY
if [[ -n "$API_KEY" ]]; then
  if grep -q '^GEMINI_API_KEY=' .env; then
    if [[ "$OSTYPE" == darwin* ]]; then sed -i '' "s|^GEMINI_API_KEY=.*|GEMINI_API_KEY=$API_KEY|" .env
    else sed -i "s|^GEMINI_API_KEY=.*|GEMINI_API_KEY=$API_KEY|" .env; fi
  else printf '\nGEMINI_API_KEY=%s\n' "$API_KEY" >> .env; fi
fi
printf '\nBuilding and starting MediMind AI...\n'
docker compose up -d --build
printf '\nMediMind AI is starting at http://localhost:8080\n'
echo "Check status: docker compose ps"
echo "View logs: docker compose logs -f"
echo "Stop: ./scripts/stop.sh"
