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
├── scripts/ (Windows, macOS, Linux setup, stop, backup)
├── docs/
│   ├── SELF_HOSTING.md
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
├── docker-compose.yml
├── LICENSE
└── README.md
```

## Quick start — self-host locally

MediMind AI runs on Windows, macOS, and Linux using Docker Compose. You do not need to deploy to a cloud hosting provider.

### Windows (PowerShell)

Install and start [Docker Desktop](https://docs.docker.com/get-started/get-docker/), then run:

```powershell
git clone https://github.com/umarhabib-cr/medimind-ai.git
cd medimind-ai
.\scripts\setup.ps1
```

If PowerShell script execution is restricted, use ` .\scripts\setup.cmd` (without the leading space).

### macOS

Install and start [Docker Desktop](https://docs.docker.com/get-started/get-docker/), then run:

```bash
git clone https://github.com/umarhabib-cr/medimind-ai.git
cd medimind-ai
chmod +x scripts/*.sh
./scripts/setup.sh
```

### Linux

Install [Docker Engine and Docker Compose v2](https://docs.docker.com/engine/install/), then run:

```bash
git clone https://github.com/umarhabib-cr/medimind-ai.git
cd medimind-ai
chmod +x scripts/*.sh
./scripts/setup.sh
```

The setup wizard creates a local `.env` with unique JWT and database secrets, optionally accepts a Gemini API key, builds the containers, and starts the application. Existing `.env` files are preserved.

Open **http://localhost:8080**. Create an account and start using MediMind AI. A Gemini API key is required for AI responses; obtain one from [Google AI Studio](https://aistudio.google.com/app/apikey). Without the key, the local UI and account/database services start, but AI chat is unavailable.

### Manage your local instance

```bash
docker compose ps                 # status and health
docker compose logs -f            # follow logs
docker compose up -d --build      # rebuild after updating source
docker compose down               # stop; preserve all data
docker compose down -v            # destructive: delete the database volume
```

Stop scripts are also provided: `scripts/stop.ps1` for Windows and `scripts/stop.sh` for macOS/Linux.

Full instructions, configuration, backups, restore, troubleshooting, and privacy details: **[Self-hosting guide](docs/SELF_HOSTING.md)**.

### Optional: run the developer stack without Docker

For contributors, install Python 3.12+, Node.js 20+, and npm. Configure `backend/.env` with a strong `JWT_SECRET` and optional `GEMINI_API_KEY`, install `backend/requirements.txt`, then run the FastAPI app with `uvicorn app.main:app --app-dir backend --reload`. In another terminal run `npm install` and `npm run dev`. The development backend uses a local SQLite database under `backend/data/`. See [Contributing](CONTRIBUTING.md).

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

Interactive API documentation: [http://localhost:8080/docs](http://localhost:8080/docs).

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
