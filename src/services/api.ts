export interface AuthSession {
  token: string;
  email: string;
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | string;
  content: string;
  createdAt: string;
}

export interface SendMessageResponse {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const SESSION_KEY = "nova_chat_session";
const SESSION_EVENT = "nova-session-change";

export function parseStoredSession(raw: string | null): AuthSession | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (typeof parsed.token === "string" && parsed.token && typeof parsed.email === "string" && parsed.email) {
      return { token: parsed.token, email: parsed.email };
    }
  } catch {
    // Ignore malformed local storage data and treat user as signed out.
  }
  return null;
}

export function subscribeToSession(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(SESSION_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SESSION_EVENT, callback);
  };
}

export function getSessionSnapshot(): string | null {
  return window.localStorage.getItem(SESSION_KEY);
}

export function saveStoredSession(session: AuthSession): void {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function clearStoredSession(): void {
  window.localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(path, { ...options, headers });
  if (!response.ok) {
    let message = response.statusText || "Request failed";
    try {
      const payload = (await response.json()) as { message?: string; error?: string };
      message = payload.message || payload.error || message;
    } catch {
      // Non-JSON error body; keep HTTP status text.
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export function authenticate(
  mode: "login" | "register",
  email: string,
  password: string,
): Promise<AuthSession> {
  return request<AuthSession>(`/api/auth/${mode}`, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function listConversations(token: string): Promise<Conversation[]> {
  return request<Conversation[]>("/api/conversations", {}, token);
}

export function createConversation(token: string): Promise<Conversation> {
  return request<Conversation>("/api/conversations", { method: "POST" }, token);
}

export function renameConversation(token: string, id: string, title: string): Promise<Conversation> {
  return request<Conversation>(
    `/api/conversations/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ title }),
    },
    token,
  );
}

export function deleteConversation(token: string, id: string): Promise<void> {
  return request<void>(
    `/api/conversations/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    token,
  );
}

export function listMessages(token: string, conversationId: string): Promise<ChatMessage[]> {
  return request<ChatMessage[]>(
    `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
    {},
    token,
  );
}

export function sendMessage(
  token: string,
  conversationId: string,
  content: string,
): Promise<SendMessageResponse> {
  return request<SendMessageResponse>(
    `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ content }),
    },
    token,
  );
}
