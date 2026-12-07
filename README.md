# MediMind AI

A healthcare-information assistant portfolio project. This first milestone includes a React/Vite frontend and a FastAPI backend connected to Gemini.

> **Safety scope:** MediMind AI is an educational prototype, not a medical device and not a substitute for professional medical care. Do not enter identifiable patient information or upload real patient records. Use synthetic or properly de-identified sample data only.

## Requirements
- Windows 10/11
- Python 3.10+
- Node.js 20+
- VS Code
- A Gemini API key from Google AI Studio (optional for UI preview; required for live AI responses)

## 1. Open the project
Extract the ZIP, open the `medimind-ai` folder in VS Code.

## 2. Start the backend
Open a VS Code terminal:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and replace `PASTE_YOUR_GEMINI_API_KEY_HERE` with your own key. Keep this file private and never upload it to GitHub.

Then run:

```powershell
uvicorn app.main:app --reload
```

Backend health check: http://localhost:8000/api/health
API docs: http://localhost:8000/docs

## 3. Start the frontend
Open a **second** VS Code terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

## Current milestone
- Premium responsive dark dashboard shell
- Functional chat UI
- FastAPI health endpoint
- Gemini API integration on the server (API key stays out of the browser)
- Basic healthcare safety instructions and visible educational-use disclaimer

## Next milestones
1. Add provider adapters for Groq and OpenRouter with server-side secret management.
2. Add synthetic-document PDF ingestion and RAG with citations.
3. Add evaluation datasets, rubric scoring, and side-by-side model comparisons.
4. Add automated tests, logging, rate limiting, and production deployment guidance.

## Troubleshooting
- If PowerShell blocks virtual-environment activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in that terminal, then activate again.
- If the UI says API offline, confirm the backend terminal is running at port 8000.
- If the AI reports it is not configured, check `backend/.env` and restart Uvicorn after saving it.
