# MediMind AI

<p align="center">
  <strong>An AI-assisted healthcare information workspace</strong><br/>
  Explore general health topics and ask questions about your own educational PDF documents.
</p>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" />
  <img alt="FastAPI" src="https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=111" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" />
  <img alt="Docker" src="https://img.shields.io/badge/Deploy-Docker-2496ED?logo=docker&logoColor=white" />
</p>

> **Important safety notice:** MediMind AI is an educational software prototype, not a medical device. It does not diagnose conditions, prescribe treatment, or replace a licensed clinician. Never use it for emergencies or upload identifiable patient records. Use synthetic or de-identified sample documents only.

## Overview

MediMind AI combines a conversational interface with document-aware question answering. A user can explore general health topics, upload a text-based PDF, and ask questions that may be answered using relevant excerpts from that document.

The application is intentionally scoped as a portfolio-grade engineering project. It demonstrates frontend development, API design, LLM integration, document processing, SQL persistence, containerization, and developer documentation without claiming clinical validation.

## Features

- Responsive dark React interface with conversation history.
- Gemini-powered chat through a server-side FastAPI integration.
- Session-scoped chat and uploaded-document storage in SQLite.
- PDF validation, bounded upload size, text extraction, and lightweight keyword retrieval.
- Recent conversation context sent to the model.
- Source filename attribution when document excerpts are used.
- Request validation, configurable CORS, health endpoint, and clear-history endpoint.
- Typed TypeScript API client shared by the React UI.
- Dockerfiles and Docker Compose for a reproducible local stack.

## Architecture

```text
Browser
  |
  | React + TypeScript API client
  v
Vite dev proxy / Nginx reverse proxy
  |
  v
FastAPI REST API
  |                 |
  |                 +--> Gemini API (server-side key)
  |
  +--> SQLite
  |      +--> chat messages
  |      +--> extracted PDF text
  |
  +--> pypdf document extraction
```

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, JavaScript/JSX, TypeScript, CSS, HTML |
| Backend | Python 3.12+, FastAPI, Pydantic |
| AI | Google Gemini API |
| Document processing | pypdf, lightweight keyword-based retrieval |
| Database | SQLite, SQL schema |
| Tooling | Vite, TypeScript compiler |
| DevOps | Docker, Docker Compose, Nginx |
| Configuration and docs | JSON, YAML, Markdown |

The document retrieval currently uses keyword scoring over extracted PDF paragraphs. It is not a vector database or embedding-based RAG implementation; that is a future enhancement.

## Project structure

```text
.
├── backend/
│   ├── app/
│   │   └── main.py
│   ├── tests/
│   │   └── test_api.py
│   ├── schema.sql
│   ├── requirements.txt
│   └── Dockerfile
├── src/
│   ├── lib/
│   │   └── api.ts
│   ├── App.jsx
│   ├── main.jsx
│   ├── styles.css
│   └── vite-env.d.ts
├── .github/
│   └── workflows/
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── package.json
├── tsconfig.json
├── vite.config.js
└── README.md
```

## Run locally

### 1. Prerequisites

- Python 3.10 or newer
- Node.js 20 or newer and npm
- A Google Gemini API key

### 2. Configure the backend

From the repository root:

```bash
python -m venv .venv
```

Activate the virtual environment:

```powershell
# Windows PowerShell
.venv\Scripts\Activate.ps1
```

```bash
# macOS / Linux
source .venv/bin/activate
```

Install backend dependencies and configure the environment:

```bash
pip install -r backend/requirements.txt
cp .env.example backend/.env
```

On Windows, copy the environment file with:

```powershell
Copy-Item .env.example backend/.env
```

Add your Gemini API key to `backend/.env`. Never commit this file.

Start the API from the repository root:

```bash
uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

API documentation: http://localhost:8000/docs

### 3. Start the frontend

In a second terminal:

```bash
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` requests to the local FastAPI server. If the API is hosted elsewhere, set `VITE_API_URL` to its base URL.

## Run with Docker

Copy `.env.example` to the repository-root `.env`, add your Gemini key, then run:

```bash
docker compose up --build
```

Open http://localhost:8080. The API is also exposed at http://localhost:8000. SQLite data is stored in a named Docker volume.

To stop the stack:

```bash
docker compose down
```

## API reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Service health and AI configuration status |
| POST | `/api/chat` | Send a message and receive an AI response |
| GET | `/api/sessions/{session_id}/messages` | Retrieve a session's conversation |
| POST | `/api/sessions/{session_id}/documents` | Upload a PDF (10 MB maximum) |
| DELETE | `/api/sessions/{session_id}/history` | Delete session messages and documents |

Interactive API documentation is available at `/docs` when the backend is running.

## Development commands

```bash
# Frontend production build
npm run build

# TypeScript type-check
npm run typecheck

# Backend automated tests
cd backend
pytest -q
```

The project includes a small API test suite. Run validation after configuration is complete; automated test and browser verification are not represented as passed until they have actually been executed.

## Privacy, safety, and production limitations

This prototype does not include user accounts, authenticated authorization, encryption at rest, audit logging, clinical validation, or production-grade multi-tenant isolation. A session ID is a workspace identifier, not an authentication credential. SQLite is intended for local demonstration.

Do not deploy this application for real patient data or clinical decisions. A real-world healthcare product would require, at minimum, security and threat-model reviews, identity and access management, encrypted managed storage, retention and deletion policies, monitoring, clinical evaluation, and applicable legal/regulatory review.

See [SECURITY.md](SECURITY.md) for the current security scope and [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## Roadmap

- Embedding-based retrieval with a vector store and source-level citations.
- Authenticated accounts and authorization-backed data isolation.
- PostgreSQL deployment profile and database migrations.
- Structured AI evaluation and safety regression datasets.
- Observability, rate limiting, and deployment automation.

---

Built as a full-stack AI engineering portfolio project.
