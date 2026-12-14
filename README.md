# MediMind AI

<p align="center">
  <strong>An AI-assisted healthcare learning workspace</strong><br/>
  Private conversations, document-aware Q&A, and a modern full-stack architecture.
</p>

<p align="center">
  <a href="https://github.com/umarhabib-cr/medimind-ai/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/umarhabib-cr/medimind-ai/actions/workflows/ci.yml/badge.svg?branch=feature/complete-medimind-mvp" /></a>
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" />
  <img alt="FastAPI" src="https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi" />
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=111" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql" />
  <img alt="pgvector" src="https://img.shields.io/badge/Vector%20Search-pgvector-5B8C5A" />
  <img alt="Docker" src="https://img.shields.io/badge/Containers-Docker-2496ED?logo=docker" />
</p>

> **Safety notice:** MediMind AI is an educational portfolio prototype, not a medical device. It does not diagnose conditions, prescribe treatment, or replace a licensed clinician. Do not use it for emergencies or upload identifiable patient records. Use synthetic or de-identified sample documents only.

## Overview

MediMind AI is a full-stack application for exploring general health topics and asking questions about educational PDF documents. A React interface communicates with a FastAPI backend, which manages authenticated conversations, document processing, Gemini-powered responses, and retrieval from a user’s uploaded material.

The project demonstrates frontend engineering, REST API development, authentication, relational data modeling, LLM integration, retrieval-augmented generation (RAG), vector search, containerization, and continuous integration.

## Highlights

- **Private accounts:** registration and login with JWT bearer authentication and Argon2 password hashing.
- **Account-level data isolation:** conversations and uploaded documents belong to the authenticated user; server-side ownership checks protect conversation operations.
- **AI chat:** Google Gemini responses with recent conversation context.
- **PDF knowledge retrieval:** bounded PDF uploads, text extraction, overlapping chunking, source attribution, and document-aware answers.
- **Semantic search:** Gemini embeddings (768 dimensions) with PostgreSQL/pgvector and cosine similarity; keyword fallback when embeddings are unavailable.
- **Flexible development database:** PostgreSQL + pgvector for the Docker stack, with SQLite as a local fallback.
- **Responsive workspace:** dark interface, sign-in/sign-up screens, chat suggestions, upload feedback, connection status, and session controls.
- **Containerized deployment:** Docker Compose runs PostgreSQL/pgvector, FastAPI, and an Nginx-served frontend.
- **Automated validation:** GitHub Actions checks backend tests, TypeScript types, and the production frontend build.

## Screenshots

Real application screenshots should be captured from a locally running instance and committed under `docs/screenshots/`. See the [screenshot capture guide](docs/SCREENSHOTS.md). No mockups are presented as live product screenshots.

## Architecture

The high-level request path is:

```mermaid
flowchart LR
    U[User / Browser] --> FE[React + Vite UI]
    FE -->|HTTP + Bearer JWT| RP[Nginx reverse proxy]
    RP --> API[FastAPI application]
    API --> AUTH[JWT validation<br/>Argon2 password hashing]
    API --> CHAT[Gemini chat API]
    API --> DOC[PDF extraction<br/>chunking and embeddings]
    DOC --> EMB[Gemini embedding API]
    API --> DB[(PostgreSQL + pgvector)]
    DB --> VEC[Cosine similarity<br/>HNSW index]
    API -. local development .-> SQLITE[(SQLite fallback)]
    CHAT --> API
    VEC --> API
    API --> FE
```

For a deeper component view, data flow, and security boundaries, see [Architecture Notes](docs/ARCHITECTURE.md).

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, JavaScript/JSX, TypeScript API client, Vite, CSS |
| Backend | Python 3.12+, FastAPI, Pydantic, SQLAlchemy |
| Authentication | JWT bearer tokens, Argon2 |
| Generative AI | Google Gemini chat and embedding APIs |
| Retrieval | PDF text extraction, chunking, embeddings, cosine similarity, pgvector, HNSW, keyword fallback |
| Persistence | PostgreSQL, SQLite |
| Infrastructure | Docker, Docker Compose, Nginx |
| Quality | pytest, TypeScript compiler, GitHub Actions |

## Repository layout

```text
.
├── .github/workflows/ci.yml
├── backend/
│   ├── app/main.py
│   ├── tests/
│   │   ├── test_api.py
│   │   └── test_rag.py
│   ├── schema.sql
│   ├── requirements.txt
│   └── Dockerfile
├── docs/
│   ├── ARCHITECTURE.md
│   └── SCREENSHOTS.md
├── src/
│   ├── lib/api.ts
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── package.json
├── tsconfig.json
└── README.md
```

## Getting started

### Prerequisites

- Python 3.10+ (Python 3.12 recommended)
- Node.js 20+ and npm
- A Google AI Studio Gemini API key
- A strong, unique JWT secret (at least 32 characters)

### 1. Configure environment variables

Copy the template into the backend environment file.

**macOS / Linux**
```bash
cp .env.example backend/.env
```

**Windows PowerShell**
```powershell
Copy-Item .env.example backend/.env
```

Set the following values in `backend/.env`:

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio API key |
| `JWT_SECRET` | Unique random secret, at least 32 characters |
| `GEMINI_MODEL` | Chat model (default: `gemini-2.5-flash`) |
| `GEMINI_EMBEDDING_MODEL` | Embedding model (default: `gemini-embedding-001`) |
| `ACCESS_TOKEN_MINUTES` | Access-token lifetime |

Generate a JWT secret:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Never commit `.env` files, API keys, database passwords, or real user/health data.

### 2. Run locally with SQLite

Create and activate a virtual environment:

```bash
python -m venv .venv
```

**Windows PowerShell**
```powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux**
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

Open [http://localhost:5173](http://localhost:5173), create an account, and start a conversation. The local SQLite database is stored under `backend/data/`. API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).

### 3. Run the Docker Compose stack

1. Copy `.env.example` to the repository root as `.env`.
2. Set a strong `POSTGRES_PASSWORD` and make the password in `DATABASE_URL` match it.
3. Set `JWT_SECRET` and `GEMINI_API_KEY`.
4. Start the services:

```bash
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). The stack uses a pgvector-enabled PostgreSQL image, FastAPI, and Nginx. PostgreSQL data is stored in a named Docker volume.

Stop the stack:

```bash
docker compose down
```

To also remove the database volume (permanently deletes its data):

```bash
docker compose down -v
```

## API overview

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Service and database health |
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Sign in and receive a JWT |
| GET | `/api/auth/me` | Bearer token | Get the current account |
| POST | `/api/chat` | Bearer token | Send a chat message |
| GET | `/api/sessions/{session_id}/messages` | Bearer token | Read an owned conversation |
| POST | `/api/sessions/{session_id}/documents` | Bearer token | Upload a PDF (10 MB maximum) |
| DELETE | `/api/sessions/{session_id}/history` | Bearer token | Delete an owned conversation and its documents |

Interactive API documentation: `/docs`.

## Document retrieval flow

1. Validate the uploaded PDF and extract selectable text.
2. Split the text into overlapping chunks.
3. Generate 768-dimensional embeddings with the configured Gemini embedding model.
4. Store document chunks and vectors in PostgreSQL/pgvector, or JSON-encoded vectors in SQLite.
5. Embed the user's question and retrieve relevant chunks using cosine similarity.
6. Add retrieved excerpts and source filenames to the model context.
7. Use keyword matching as a fallback when embedding generation or vector retrieval is unavailable.

Uploaded content is untrusted reference material. Retrieval is scoped to the authenticated user's conversation.

## CI and local validation

The GitHub Actions workflow runs the following checks:

- Backend: install `backend/requirements.txt` and run `pytest`.
- Frontend: install npm dependencies, run `npm run typecheck`, and run `npm run build`.

Run the same checks locally from the repository root:

```bash
PYTHONPATH=backend pytest -q backend/tests
npm run typecheck
npm run build
```

The workflow status badge at the top of this README links to the Actions workflow. A green workflow run confirms those automated checks passed for that commit; it is not a security audit or clinical validation.

## Security, privacy, and production readiness

This is a portfolio prototype, not a production healthcare service. Current safeguards and known gaps are documented in [SECURITY.md](SECURITY.md).

Not yet implemented or independently validated: email verification, password reset/account recovery, refresh-token rotation, MFA, API rate limiting, Alembic migrations, application-level encryption for stored document content, formal penetration testing, and clinical validation. The demo stores access tokens in browser session storage; production authentication should use a carefully reviewed secure, HttpOnly cookie strategy with an appropriate CSRF model.

Do not deploy this application for real patient data or clinical decisions. A real healthcare product requires a threat model, privacy review, encryption and retention controls, monitoring, clinical evaluation, and applicable legal/regulatory review.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development principles, local setup, validation commands, and pull-request expectations. Please never include API credentials, private medical records, or identifiable patient data in commits or issue reports.

---

Built as a full-stack AI engineering portfolio project.
