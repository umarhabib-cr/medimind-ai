# MediMind AI — Architecture Notes

## System context

MediMind AI is an educational health-information assistant. The browser is the presentation layer; FastAPI owns authentication, authorization, document processing, retrieval orchestration, and model-provider calls.

```mermaid
flowchart TB
    subgraph Client["Client boundary"]
      Browser["Browser"]
      React["React application"]
      ApiClient["Typed API client"]
      Browser --> React --> ApiClient
    end

    subgraph Server["Application boundary"]
      Proxy["Nginx / Vite proxy"]
      FastAPI["FastAPI routes"]
      Auth["JWT authentication"]
      Ownership["Conversation ownership checks"]
      Chat["Chat orchestration"]
      Ingest["PDF ingestion and chunking"]
      Retrieve["Embedding and retrieval"]
      Proxy --> FastAPI
      FastAPI --> Auth
      FastAPI --> Ownership
      FastAPI --> Chat
      FastAPI --> Ingest
      Chat --> Retrieve
    end

    subgraph Providers["External provider boundary"]
      GeminiChat["Gemini chat model"]
      GeminiEmbed["Gemini embedding model"]
    end

    subgraph Storage["Persistence boundary"]
      Postgres[("PostgreSQL")]
      Vector[("pgvector")]
      SQLite[("SQLite local fallback")]
    end

    ApiClient -->|"HTTP + bearer token"| Proxy
    Chat --> GeminiChat
    Ingest --> GeminiEmbed
    Retrieve --> GeminiEmbed
    Ownership --> Postgres
    Ingest --> Postgres
    Retrieve --> Vector
    FastAPI -. "local mode" .-> SQLite
```

## Main request flows

### Authentication

1. The user submits registration or login details through the React auth screen.
2. The frontend sends the request to the FastAPI authentication endpoint.
3. The backend hashes new passwords with Argon2 and verifies existing password hashes during login.
4. On successful authentication, the API returns a signed JWT and the account summary.
5. The frontend keeps the access token in session storage and attaches it as a bearer token to protected API requests.

### Document ingestion and question answering

```mermaid
sequenceDiagram
    actor User
    participant UI as React UI
    participant API as FastAPI
    participant Embed as Gemini Embeddings
    participant DB as PostgreSQL / SQLite
    participant LLM as Gemini Chat

    User->>UI: Select educational PDF
    UI->>API: Upload PDF (authenticated)
    API->>API: Validate, extract text, split into chunks
    API->>Embed: Create chunk embeddings
    Embed-->>API: 768-dimensional vectors
    API->>DB: Save document, chunks, vectors
    User->>UI: Ask a question
    UI->>API: Chat request + session ID
    API->>API: Verify JWT and session ownership
    API->>Embed: Embed question
    Embed-->>API: Query vector
    API->>DB: Similarity search / keyword fallback
    DB-->>API: Relevant chunks and source metadata
    API->>LLM: Question + conversation context + retrieved excerpts
    LLM-->>API: Draft response
    API-->>UI: Answer and source metadata
```

## Data ownership and authorization

- The authenticated account is the source of identity; a session ID is not an authorization credential.
- Conversation reads, chat operations, document uploads, and history deletion must verify ownership on the server.
- Documents are associated with their conversation and account. Retrieval must not cross account or conversation boundaries.
- Provider API keys remain on the backend and must never be exposed to browser code.

## Persistence modes

| Mode | Storage | Intended use |
|---|---|---|
| Local fallback | SQLite | Simple local development |
| Containerized stack | PostgreSQL + pgvector | Integrated development and portfolio demonstration |

The PostgreSQL path stores 768-dimensional vectors and uses cosine similarity with an HNSW index. SQLite provides a lightweight fallback and stores vector data in JSON form for local similarity calculations. Keyword retrieval is the fallback when embeddings or vector retrieval are unavailable.

## Operational boundaries

- The Docker Compose stack includes the database, API, and frontend reverse-proxy path.
- Nginx serves the built frontend and proxies API traffic to FastAPI.
- GitHub Actions validates backend tests, frontend TypeScript, and the frontend production build.
- Environment-specific secrets are supplied at runtime; never commit real values.

## Known limitations

This architecture is not a clinical or production security design. Known gaps include email verification, password recovery, refresh-token rotation, MFA, rate limiting, database migrations, application-level encryption of stored document text, formal security testing, audit/retention controls, and clinical validation. The current browser token approach is demo-level; production should use a reviewed secure cookie and CSRF strategy.
