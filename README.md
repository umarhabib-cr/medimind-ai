# MediMind AI

<p align="center">
  <strong>An AI-assisted healthcare information workspace</strong><br/>
  Secure accounts, private conversations, and document-aware educational Q&A.
</p>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" />
  <img alt="FastAPI" src="https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=111" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white" />
  <img alt="pgvector" src="https://img.shields.io/badge/Search-pgvector-5B8C5A" />
  <img alt="Docker" src="https://img.shields.io/badge/Deploy-Docker-2496ED?logo=docker&logoColor=white" />
</p>

> **Important safety notice:** MediMind AI is an educational software prototype, not a medical device. It does not diagnose conditions, prescribe treatment, or replace a licensed clinician. Never use it for emergencies or upload identifiable patient records. Use synthetic or de-identified sample documents only.

## Overview

MediMind AI is a full-stack AI application for exploring general health topics and asking questions about educational PDF documents. It combines a React interface, a FastAPI service, account-based access control, SQL persistence, Gemini chat, and document retrieval.

The project demonstrates practical engineering across frontend development, API design, authentication, relational databases, LLM integration, vector search, containerization, and CI. It is a portfolio prototype, not a clinically validated product.

## Features

- Responsive dark React interface with sign-up and sign-in screens.
- JWT bearer authentication with Argon2 password hashing.
- User-owned conversations and document records; API routes verify conversation ownership.
- PostgreSQL support with pgvector embeddings and an HNSW cosine-similarity index.
- SQLite fallback for local development without a PostgreSQL server.
- Gemini-powered chat with recent conversation context.
- PDF validation, bounded uploads, text extraction, chunking, and source filename attribution.
- Gemini text embeddings for semantic retrieval when configured.
- Keyword retrieval fallback when embeddings are unavailable; SQLite uses cosine similarity over stored embedding vectors when embeddings exist.
- TypeScript API client that attaches the signed-in access token to protected requests.
- Docker Compose stack with PostgreSQL + pgvector, FastAPI, React build, and Nginx reverse proxy.
- GitHub Actions workflow for backend checks, TypeScript checking, and frontend build.

## Architecture

```text
React + TypeScript browser
  |  Sign up / Sign in / Bearer token
  v
Nginx or Vite proxy
  |
  v
FastAPI
  |-- JWT validation + Argon2 password verification
  |-- Conversation ownership checks
  |-- Gemini chat completion
  |-- PDF text extraction and chunking
  |-- Gemini embeddings
  |
  +--> PostgreSQL + pgvector (Docker / production-like)
  |      +--> users, conversations, messages, documents
  |      +--> 768-dimensional document embeddings
  |      +--> HNSW cosine-similarity search
  |
  +--> SQLite (local fallback)
         +--> relational records and JSON-stored vectors
```

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, JavaScript/JSX, TypeScript, CSS, HTML |
| Backend | Python 3.12+, FastAPI, Pydantic |
| Authentication | JWT, Argon2 |
| AI | Google Gemini chat and embedding APIs |
| Retrieval | Chunking, embeddings, pgvector, HNSW, cosine similarity, keyword fallback |
| Database | PostgreSQL, SQLite, SQLAlchemy, SQL |
| Tooling | Vite, TypeScript compiler |
| DevOps | Docker, Docker Compose, Nginx, GitHub Actions YAML |
| Configuration and docs | JSON, YAML, Markdown |

## Project structure

```text
.
├── .github/workflows/ci.yml
├── backend/
│   ├── app/main.py
│   ├── tests/test_api.py
│   ├── schema.sql
│   ├── requirements.txt
│   └── Dockerfile
├── src/
│   ├── lib/api.ts
│   ├── App.jsx
│   ├── main.jsx
│   ├── styles.css
│   └── vite-env.d.ts
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── package.json
├── tsconfig.json
└── README.md
```

## Configuration

Create your environment file:

```bash
cp .env.example backend/.env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example backend/.env
```

Set these values in `backend/.env` for local development:

- `GEMINI_API_KEY`: your Google AI Studio API key.
- `JWT_SECRET`: a unique random secret with at least 32 characters.
- `GEMINI_MODEL`: chat model name (default: `gemini-2.5-flash`).
- `GEMINI_EMBEDDING_MODEL`: embedding model name (default: `gemini-embedding-001`).

Generate a strong JWT secret:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Never commit `.env` files or API credentials.

## Run locally with SQLite

### Prerequisites

- Python 3.10+ (Python 3.12 recommended)
- Node.js 20+ and npm
- A Gemini API key
- A generated JWT secret

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

macOS / Linux:

```bash
source .venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

Start the API from the repository root:

```bash
uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

In a second terminal, install and start the frontend:

```bash
npm install
npm run dev
```

Open http://localhost:5173, create an account, and start a conversation. The local SQLite database is stored under `backend/data/`. Set `DATABASE_URL` only if you want to override the SQLite default.

API documentation: http://localhost:8000/docs

## Run with PostgreSQL + pgvector using Docker

1. Copy `.env.example` to the repository root as `.env`.
2. Set a strong `POSTGRES_PASSWORD` and make the password in `DATABASE_URL` match it.
3. Set `JWT_SECRET` and `GEMINI_API_KEY`.
4. Start the stack:

```bash
docker compose up --build
```

Open http://localhost:8080. PostgreSQL uses the pgvector-enabled image. The API creates the vector extension and application tables on startup, then creates an HNSW index for cosine similarity. PostgreSQL data persists in a named Docker volume.

Stop the stack:

```bash
docker compose down
```

To also delete the local database volume (this permanently deletes its data):

```bash
docker compose down -v
```

## API reference

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/api/health` | No | Service and database status |
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Sign in and receive JWT |
| GET | `/api/auth/me` | Bearer token | Current account |
| POST | `/api/chat` | Bearer token | Send a message |
| GET | `/api/sessions/{session_id}/messages` | Bearer token | Read owned conversation |
| POST | `/api/sessions/{session_id}/documents` | Bearer token | Upload a PDF (10 MB maximum) |
| DELETE | `/api/sessions/{session_id}/history` | Bearer token | Delete owned conversation and documents |

Interactive API docs are available at `/docs`.

## Retrieval flow

1. Extract selectable text from an uploaded PDF.
2. Split extracted text into overlapping chunks.
3. Generate 768-dimensional embeddings using the configured Gemini embedding model.
4. Store chunks and vectors in PostgreSQL/pgvector, or JSON-encoded vectors in SQLite.
5. Embed the user's question and retrieve the closest chunks using cosine distance.
6. Include relevant excerpts and filenames in the LLM prompt.
7. Fall back to keyword matching if embedding generation or vector retrieval is unavailable.

The application treats uploaded text as untrusted reference material. Retrieval is scoped to the authenticated user's conversation.

## Development commands

```bash
npm run typecheck
npm run build

# Run backend tests from repository root
PYTHONPATH=backend pytest -q backend/tests
```

The GitHub Actions workflow is available for a single manual validation run after development is complete. Do not describe checks as passed until they have actually been run against the final commit.

## Security and production limitations

This remains a portfolio prototype. It does not yet include email verification, password reset, refresh-token rotation, account recovery, rate limiting, Alembic migrations, encrypted application-level document storage, audit logging, formal penetration testing, or clinical validation. Access tokens are held in browser session storage for this demo; a production web application should prefer a carefully configured secure, HttpOnly cookie strategy and a reviewed CSRF model.

Do not deploy this application for real patient data or clinical decisions. A real healthcare product would require a security threat model, formal privacy review, robust identity and access management, encryption and retention controls, monitoring, clinical evaluation, and applicable legal/regulatory review.

See [SECURITY.md](SECURITY.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

---

Built as a full-stack AI engineering portfolio project.
