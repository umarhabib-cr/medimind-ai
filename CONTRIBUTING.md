# Contributing to MediMind AI

Thanks for helping improve MediMind AI. This repository is an educational prototype, not a clinical product.

## Development principles

- Keep Gemini and JWT secrets on the server. Never expose secrets through frontend environment variables.
- Do not add features that diagnose, prescribe, or replace a clinician.
- Treat uploaded documents as untrusted input and keep retrieval scoped to the authenticated user's conversation.
- Preserve server-side ownership checks on every conversation and document endpoint.
- Add or update automated tests when changing API behavior.
- Keep accessibility, responsive behavior, and clear error states in mind.
- Never add real patient information, API keys, or private medical records to commits, screenshots, fixtures, or issue reports.

## Local workflow

1. Create a feature branch.
2. Copy `.env.example` to `backend/.env`.
3. Set a Gemini API key and generate a unique JWT secret (at least 32 characters).
4. Install backend dependencies from `backend/requirements.txt`.
5. Install frontend dependencies with `npm install`.
6. Run FastAPI and Vite in separate terminals.
7. Create a demo account and use synthetic or de-identified PDF documents.

For PostgreSQL development, use the pgvector-enabled Docker Compose database and configure `POSTGRES_PASSWORD`.

## Validation

Before opening a pull request, run:

```bash
PYTHONPATH=backend pytest -q backend/tests
npm run typecheck
npm run build
```

Describe exactly which commands were run and whether they passed. Do not report unexecuted checks as passing.

## Pull requests

Describe the user-facing change, implementation details, configuration changes, database impact, security implications, and validation performed. Schema changes should include an appropriate migration plan before production use.
