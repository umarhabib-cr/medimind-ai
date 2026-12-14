# MediMind AI

MediMind AI is an educational healthcare-information assistant built with React, FastAPI, and Google's Gemini API. It helps users explore general health topics and understand text in their own PDF documents.

> **Safety scope:** Educational prototype only. It does not diagnose, prescribe treatment, or replace a licensed clinician. Never use it for emergencies or upload identifiable patient records. Use synthetic or de-identified sample files only.

## Features

- Responsive dark healthcare assistant interface
- Gemini-powered conversational Q&A through a server-side API key
- Per-session conversation history stored in local SQLite
- PDF text extraction and lightweight retrieval-augmented answers
- Source filenames shown when uploaded document excerpts are used
- Health endpoint, request validation, CORS configuration, and upload limits
- Clear conversation and document history controls

## Stack

React 18, Vite, Lucide, Python 3.10+, FastAPI, Pydantic, Google Gemini SDK, SQLite, pypdf.

## Run locally

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Copy `.env.example` to `backend/.env` and set `GEMINI_API_KEY`. Then, from the repository root:

```bash
uvicorn app.main:app --app-dir backend --reload --host 0.0.0.0 --port 8000
```

API docs: http://localhost:8000/docs

### Frontend

In a second terminal, from the repository root:

```bash
npm install
npm run dev
```

Open http://localhost:5173. Optional: set `VITE_API_URL` if the API runs at a different address.

## API

- `GET /api/health`
- `POST /api/chat` — JSON: `{ "session_id": "...", "message": "..." }`
- `GET /api/sessions/{session_id}/messages`
- `POST /api/sessions/{session_id}/documents` — PDF, max 10 MB
- `DELETE /api/sessions/{session_id}/history`

## Privacy and production limitations

This prototype uses local SQLite and does not yet include accounts, multi-user authorization, encryption-at-rest, audit logging, clinical validation, or production-grade document isolation. Do not expose it publicly with real patient data. Before real-world healthcare deployment, add authentication and authorization, secure managed storage, encryption, retention controls, monitoring, threat modelling, clinical/safety review, and applicable legal/regulatory review.

## Roadmap

1. Automated backend and frontend tests.
2. Chunked embeddings and a vector store for stronger document retrieval.
3. Authenticated accounts and user-scoped storage.
4. Provider adapters and evaluation datasets.
5. Production observability, rate limits, and deployment hardening.
