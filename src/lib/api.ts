export type HealthStatus = {
  status: "ok" | "offline" | "checking" | string;
  ai_configured: boolean;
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
};

const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const API = `${API_BASE}/api`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, init);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data.detail === "string" ? data.detail : "The API request failed.";
    throw new Error(message);
  }
  return data as T;
}

export function getHealth(): Promise<HealthStatus> {
  return request<HealthStatus>("/health");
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
