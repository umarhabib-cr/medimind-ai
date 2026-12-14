# Self-hosting MediMind AI

Run MediMind AI on your own computer or server. Docker Compose provides the same setup on Windows, macOS, and Linux.

## Requirements

- Docker Desktop (Windows/macOS), or Docker Engine and Docker Compose v2 (Linux).
- 4 GB RAM available to Docker; 8 GB recommended.
- Internet access for the first image build and Gemini API requests.
- Gemini API key for AI chat and embeddings. The application can start without it, but AI requests stay disabled until configured.

Install Docker:
- Windows/macOS: https://docs.docker.com/get-started/get-docker/
- Linux: https://docs.docker.com/engine/install/ and https://docs.docker.com/compose/install/linux/

## Windows

1. Install and start Docker Desktop. Enable its WSL 2 backend if prompted.
2. Download and extract the repository ZIP, or clone it:
   ```powershell
   git clone https://github.com/umarhabib-cr/medimind-ai.git
   cd medimind-ai
   ```
3. Run from PowerShell:
   ```powershell
   .\scripts\setup.ps1
   ```
   If PowerShell script execution is restricted, use:
   ```powershell
   .\scripts\setup.cmd
   ```
4. Open http://localhost:8080.

Stop the app without deleting data:
```powershell
.\scripts\stop.ps1
```

## macOS

1. Install and start Docker Desktop.
2. Clone or extract the repository and open Terminal in its folder.
3. Run:
   ```bash
   chmod +x scripts/*.sh
   ./scripts/setup.sh
   ```
4. Open http://localhost:8080.

Stop:
```bash
./scripts/stop.sh
```

## Linux

1. Install Docker Engine and the Docker Compose v2 plugin. Configure your account to run Docker commands according to your distribution's Docker post-install instructions.
2. Clone or extract the repository and open a terminal in its folder.
3. Run:
   ```bash
   chmod +x scripts/*.sh
   ./scripts/setup.sh
   ```
4. Open http://localhost:8080.

Stop:
```bash
./scripts/stop.sh
```

## What the setup scripts do

The scripts verify Docker and Compose, create a root `.env` file if missing, generate unique local JWT and database passwords, optionally ask for a Gemini API key, then build and start the stack. Existing `.env` files are preserved and never overwritten automatically.

Services:
- **web** — Nginx serves the React application and proxies API requests.
- **api** — FastAPI application.
- **db** — PostgreSQL with pgvector enabled.

Only the web service is exposed on the host, by default at port 8080. The API and database remain on the private Docker network.

## Configuration

Edit `.env` in the repository root. The setup scripts create it automatically.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio key for chat and embeddings. |
| `GEMINI_MODEL` | Gemini chat model. |
| `GEMINI_EMBEDDING_MODEL` | Embedding model. |
| `JWT_SECRET` | Private signing secret; keep it stable for existing sessions. |
| `ACCESS_TOKEN_MINUTES` | Access-token lifetime. |
| `POSTGRES_DB` | Database name. |
| `POSTGRES_USER` | Database user. |
| `POSTGRES_PASSWORD` | Database password. |
| `MEDIMIND_PORT` | Host port for the web UI (default 8080). |

Get a Gemini key at https://aistudio.google.com/app/apikey. Never commit `.env`, publish secrets, or share them in public issues.

Apply configuration changes:
```bash
docker compose up -d
```

## Operations

```bash
docker compose ps                 # service status
docker compose logs -f            # follow all logs
docker compose logs -f api        # backend logs
docker compose restart            # restart services
docker compose up -d --build      # rebuild after updating source
docker compose down               # stop; keep database data
```

## Backups and restore

Create a database backup:
- macOS/Linux: `./scripts/backup.sh`
- Windows PowerShell: ` .\scripts\backup.ps1` (remove the leading space when copying).

Backups contain private account and conversation data. Store them securely and do not commit them.

Restore a SQL backup (replace the filename):
```bash
docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"' < backups/your-backup.sql
```

## Reset

To permanently delete the local database and all accounts, conversations, uploaded document text, and vectors:
```bash
docker compose down -v
```
Back up first if you need the data. This command cannot be undone.

## Troubleshooting

- **Docker daemon unavailable:** start Docker Desktop or the Docker service.
- **Port 8080 already in use:** set `MEDIMIND_PORT=8081` in `.env`, then run `docker compose up -d`.
- **AI not configured:** add `GEMINI_API_KEY` to `.env`, then run `docker compose up -d`.
- **Build or startup error:** inspect `docker compose logs --tail=200`.
- **Database startup:** wait until `docker compose ps` reports the database and API healthy.

## Privacy and safe use

MediMind AI is an educational prototype, not a medical device. It is not validated for diagnosis, treatment, triage, or emergency decisions. Never upload identifiable patient records or sensitive health information. The app database remains on the operator's machine/server, but prompts and document excerpts used for AI requests are sent to Google's Gemini API. Review Google's applicable privacy terms before use.
