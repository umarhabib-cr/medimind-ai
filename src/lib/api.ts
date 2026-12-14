export type AuthUser = {
  id: string;
  email: string;
};

export type AuthResult = {
  access_token: string;
  token_type: "bearer";
  user: AuthUser;
};

export type HealthStatus = {
  status: "ok" | "offline" | "checking" | string;
  ai_configured: boolean;
  auth_configured?: boolean;
  database?: string;
  vector_search?: boolean;
  service?: string;
  version?: string;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

export type ChatResult = {
  reply: string;
  session_id: string;
  sources: string[];
};

export type UploadResult = {
  id: string;
  filename: string;
  characters_extracted: number;
  chunks_created: number;
};

const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const API = `${API_BASE}/api`;
const TOKEN_KEY = "medimind-access-token";

export function getAccessToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearAccessToken(): void {
  sessionStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, init?: RequestInit, authenticated = true): Promise<T> {
  const headers = new Headers(init?.headers);
  if (authenticated) {
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  const response = await fetch(`${API}${path}`, { ...init, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data.detail === "string" ? data.detail : "The API request failed.";
    if (response.status === 401 && authenticated) clearAccessToken();
    throw new Error(message);
  }
  return data as T;
}

export function register(email: string, password: string): Promise<AuthResult> {
  return request<AuthResult>("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  }, false);
}

export function login(email: string, password: string): Promise<AuthResult> {
  return request<AuthResult>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  }, false);
}

export function getMe(): Promise<AuthUser> {
  return request<AuthUser>("/auth/me");
}

export function getHealth(): Promise<HealthStatus> {
  return request<HealthStatus>("/health", undefined, false);
}

export function getMessages(sessionId: string): Promise<{ messages: ChatMessage[] }> {
  return request<{ messages: ChatMessage[] }>(
    `/sessions/${encodeURIComponent(sessionId)}/messages`,
  );
}

export function sendChat(sessionId: string, message: string): Promise<ChatResult> {
  return request<ChatResult>("/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, message }),
  });
}

export function uploadDocument(sessionId: string, file: File): Promise<UploadResult> {
  const body = new FormData();
  body.append("file", file);
  return request<UploadResult>(
    `/sessions/${encodeURIComponent(sessionId)}/documents`,
    { method: "POST", body },
  );
}

export function deleteSessionHistory(sessionId: string): Promise<{ success: boolean }> {
  return request<{ success: boolean }>(
    `/sessions/${encodeURIComponent(sessionId)}/history`,
    { method: "DELETE" },
  );
}
