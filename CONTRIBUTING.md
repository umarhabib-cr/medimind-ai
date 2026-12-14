# Contributing to MediMind AI

Thanks for helping improve MediMind AI. This repository is an educational prototype, not a clinical product.

## Development principles

- Keep the API key on the server. Never expose secrets through frontend environment variables.
- Do not add features that diagnose, prescribe, or replace a clinician.
- Treat uploaded documents as untrusted input and keep document retrieval scoped to its session.
- Add or update automated tests when changing API behavior.
- Keep accessibility, responsive behavior, and clear error states in mind.

## Local workflow

1. Create a feature branch.
2. Install backend dependencies from `backend/requirements.txt`.
3. Install frontend dependencies with `npm install`.
4. Copy `.env.example` to `backend/.env` and add a Gemini API key.
5. Run the API and Vite development server in separate terminals.
6. Run the documented test and build commands before opening a pull request.

## Pull requests

Describe the user-facing change, implementation details, configuration changes, and validation performed. Never include real patient information, API keys, or private medical records in commits, screenshots, fixtures, or issue reports.
