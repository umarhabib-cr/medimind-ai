from __future__ import annotations

import os
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from pypdf import PdfReader

from google import genai
from google.genai import types

load_dotenv()
BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DATA_DIR / "medimind.db"
MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
API_KEY = os.getenv("GEMINI_API_KEY", "")

app = FastAPI(
    title="MediMind AI API",
    version="1.0.0",
    description="Educational healthcare information assistant. Not for diagnosis or emergencies.",
)

origins = [item.strip() for item in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",") if item.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)

SYSTEM_INSTRUCTION = """You are MediMind AI, an educational healthcare information assistant.
Give clear, cautious, evidence-aware general health information in plain language.
Do not diagnose, prescribe medication, change doses, or claim certainty. Encourage users
to consult a licensed clinician for personal medical decisions. If a user describes
possible life-threatening symptoms (such as severe chest pain, difficulty breathing,
stroke symptoms, severe bleeding, or loss of consciousness), tell them to contact local
emergency services immediately. Ask clarifying questions when needed. Clearly distinguish
general information from information found in uploaded documents. Never claim to be a doctor.
Do not request names, addresses, phone numbers, or other identifying patient information."""

@contextmanager
def db() -> Iterator[sqlite3.Connection]:
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()


def init_db() -> None:
    with db() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY, session_id TEXT NOT NULL, role TEXT NOT NULL,
            content TEXT NOT NULL, created_at TEXT NOT NULL
        )""")
        conn.execute("""CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY, session_id TEXT NOT NULL, filename TEXT NOT NULL,
            extracted_text TEXT NOT NULL, created_at TEXT NOT NULL
        )""")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_messages_session ON messages(session_id, created_at)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_documents_session ON documents(session_id)")


@app.on_event("startup")
def startup() -> None:
    init_db()


class ChatRequest(BaseModel):
    session_id: str = Field(min_length=8, max_length=80)
    message: str = Field(min_length=1, max_length=8000)


class ChatResponse(BaseModel):
    reply: str
    session_id: str
    sources: list[str] = []


def retrieve_context(session_id: str, query: str) -> tuple[str, list[str]]:
    words = {word.lower().strip(".,!?():;") for word in query.split() if len(word) > 3}
    if not words:
        return "", []
    with db() as conn:
        docs = conn.execute(
            "SELECT filename, extracted_text FROM documents WHERE session_id = ?", (session_id,)
        ).fetchall()
    ranked: list[tuple[int, str, str]] = []
    for doc in docs:
        paragraphs = [p.strip() for p in doc["extracted_text"].splitlines() if p.strip()]
        for paragraph in paragraphs:
            score = sum(1 for word in words if word in paragraph.lower())
            if score:
                ranked.append((score, doc["filename"], paragraph))
    ranked.sort(key=lambda item: item[0], reverse=True)
    selected = ranked[:5]
    if not selected:
        return "", []
    context = "\n\n".join(f"[{name}] {paragraph}" for _, name, paragraph in selected)
    sources = list(dict.fromkeys(name for _, name, _ in selected))
    return context[:12000], sources


@app.get("/api/health")
def health() -> dict[str, str | bool]:
    return {"status": "ok", "ai_configured": bool(API_KEY), "service": "MediMind AI"}


@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest) -> ChatResponse:
    user_text = payload.message.strip()
    if not user_text:
        raise HTTPException(status_code=422, detail="Message cannot be empty.")

    context, sources = retrieve_context(payload.session_id, user_text)
    prompt = user_text
    if context:
        prompt = (
            "The user has uploaded documents. Use the following excerpts only when relevant. "
            "Do not treat them as verified medical advice; explain that they come from the user's files. "
            "Cite the filename in your answer.\n\n"
            f"DOCUMENT EXCERPTS:\n{context}\n\nUSER QUESTION:\n{user_text}"
        )

    if not API_KEY:
        raise HTTPException(status_code=503, detail="AI service is not configured. Add GEMINI_API_KEY to backend/.env.")
    try:
        client = genai.Client(api_key=API_KEY)
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.25,
                max_output_tokens=1200,
            ),
        )
        reply = (response.text or "").strip()
        if not reply:
            raise RuntimeError("The AI provider returned an empty response.")
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"AI provider request failed: {str(exc)[:240]}") from exc

    now = datetime.now(timezone.utc).isoformat()
    with db() as conn:
        conn.execute(
            "INSERT INTO messages(id, session_id, role, content, created_at) VALUES(?,?,?,?,?)",
            (str(uuid.uuid4()), payload.session_id, "user", user_text, now),
        )
        conn.execute(
            "INSERT INTO messages(id, session_id, role, content, created_at) VALUES(?,?,?,?,?)",
            (str(uuid.uuid4()), payload.session_id, "assistant", reply, now),
        )
    return ChatResponse(reply=reply, session_id=payload.session_id, sources=sources)


@app.get("/api/sessions/{session_id}/messages")
def get_messages(session_id: str) -> dict[str, list[dict[str, str]]]:
    with db() as conn:
        rows = conn.execute(
            "SELECT role, content, created_at FROM messages WHERE session_id = ? ORDER BY created_at ASC",
            (session_id,),
        ).fetchall()
    return {"messages": [dict(row) for row in rows]}


@app.post("/api/sessions/{session_id}/documents")
async def upload_document(session_id: str, file: UploadFile = File(...)) -> JSONResponse:
    if not file.filename or Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(status_code=415, detail="Only PDF files are supported.")
    raw = await file.read()
    if len(raw) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="PDF must be 10 MB or smaller.")
    try:
        from io import BytesIO
        reader = PdfReader(BytesIO(raw))
        extracted = "\n".join(page.extract_text() or "" for page in reader.pages)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Could not read this PDF.") from exc
    extracted = extracted.strip()
    if not extracted:
        raise HTTPException(status_code=422, detail="No selectable text was found in this PDF.")
    if len(extracted) > 200_000:
        extracted = extracted[:200_000]
    doc_id = str(uuid.uuid4())
    with db() as conn:
        conn.execute(
            "INSERT INTO documents(id, session_id, filename, extracted_text, created_at) VALUES(?,?,?,?,?)",
            (doc_id, session_id, Path(file.filename).name[:180], extracted,
             datetime.now(timezone.utc).isoformat()),
        )
    return JSONResponse({"id": doc_id, "filename": Path(file.filename).name, "characters_extracted": len(extracted)})


@app.delete("/api/sessions/{session_id}/history")
def clear_history(session_id: str) -> dict[str, bool]:
    with db() as conn:
        conn.execute("DELETE FROM messages WHERE session_id = ?", (session_id,))
        conn.execute("DELETE FROM documents WHERE session_id = ?", (session_id,))
    return {"success": True}
