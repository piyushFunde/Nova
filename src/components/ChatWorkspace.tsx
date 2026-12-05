"use client";

import Link from "next/link";
import { FormEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { RadialLogo } from "@/components/RadialLogo";
import {
  ApiError,
  AuthSession,
  ChatMessage,
  Conversation,
  createConversation,
  deleteConversation,
  listConversations,
  listMessages,
  renameConversation,
  sendMessage,
} from "@/services/api";

interface ChatWorkspaceProps {
  session: AuthSession;
  onSignOut: () => void;
}

const STARTER_PROMPTS = [
  "Should we expand into the European market next quarter?",
  "Analyze the Q3 sales data. Why did revenue drop in August?",
  "Break down a decision, problem, or idea step by step.",
];

const GRADIENT_SOLID =
  "linear-gradient(90deg, #ffe776 0%, #ffd400 22%, #ffd000 40%, #c9c93c 60%, #86ca8a 76%, #78d0cd 100%)";

const AI_AVATAR_GRADIENT =
  "linear-gradient(105deg, #f5c40a 0%, #dcae3f 40%, #6ac6a0 62%, #22c0cf 100%)";

export function ChatWorkspace({ session, onSignOut }: ChatWorkspaceProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [deepThink, setDeepThink] = useState(false);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadedMessagesForId, setLoadedMessagesForId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const tempIdCounterRef = useRef(0);

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          onSignOut();
          return;
        }
        setError(err.message);
        return;
      }
      setError(fallback);
    },
    [onSignOut],
  );

  useEffect(() => {
    let cancelled = false;
    listConversations(session.token)
      .then((items) => {
        if (cancelled) return;
        setConversations(items);
        if (items.length > 0) {
          setActiveId((current) => current ?? items[0].id);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          handleApiError(err, "Failed to load conversations.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingConversations(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [handleApiError, session.token]);

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    listMessages(session.token, activeId)
      .then((items) => {
        if (!cancelled) {
          setMessages(items);
          setLoadedMessagesForId(activeId);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          handleApiError(err, "Failed to load messages.");
          setLoadedMessagesForId(activeId);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeId, handleApiError, session.token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function handleNewChat() {
    setError(null);
    try {
      const created = await createConversation(session.token);
      setConversations((prev) => [created, ...prev]);
      setActiveId(created.id);
      setLoadedMessagesForId(created.id);
      setMessages([]);
      setSidebarOpen(false);
    } catch (err) {
      handleApiError(err, "Could not create a new conversation.");
    }
  }

  async function handleRenameSubmit(id: string) {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    setError(null);
    try {
      const updated = await renameConversation(session.token, id, trimmed);
      setConversations((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setEditingId(null);
    } catch (err) {
      handleApiError(err, "Could not rename conversation.");
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await deleteConversation(session.token, id);
      setConversations((prev) => {
        const remaining = prev.filter((c) => c.id !== id);
        if (activeId === id) {
          setActiveId(remaining[0]?.id ?? null);
        }
        return remaining;
      });
    } catch (err) {
      handleApiError(err, "Could not delete conversation.");
    }
  }

  async function submitPrompt(rawContent: string) {
    const trimmed = rawContent.trim();
    if (!trimmed || sending) return;

    const payload = deepThink
      ? `Think step by step and structure your reasoning clearly:\n\n${trimmed}`
      : trimmed;

    setError(null);
    setSending(true);
    setDraft("");

    let targetId = activeId;
    try {
      if (!targetId) {
        const created = await createConversation(session.token);
        targetId = created.id;
        setConversations((prev) => [created, ...prev]);
        setActiveId(created.id);
        setLoadedMessagesForId(created.id);
      }

      tempIdCounterRef.current += 1;
      const optimisticUserMessage: ChatMessage = {
        id: `temp-${tempIdCounterRef.current}`,
        role: "user",
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimisticUserMessage]);

      const response = await sendMessage(session.token, targetId, payload);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUserMessage.id),
        response.userMessage,
        response.assistantMessage,
      ]);

      const updatedList = await listConversations(session.token);
      setConversations(updatedList);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => !m.id.startsWith("temp-")));
      setDraft(trimmed);
      handleApiError(err, "Failed to get a response from Nova.");
    } finally {
      setSending(false);
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitPrompt(draft);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitPrompt(draft);
    }
  }

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;
  const loadingMessages = Boolean(activeId && loadedMessagesForId !== activeId);
  const displayedMessages = activeId ? messages : [];

  return (
    <div className="flex h-screen bg-[#0c0c0c] text-[#fafafa] overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/70 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-white/[0.065] bg-[#111111] transition-transform duration-200 md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/[0.065] px-4 py-4">
          <Link href="/" className="flex items-center gap-2.5 font-medium tracking-tight text-base text-[#fafafa]">
            <RadialLogo className="h-8 w-8" />
            <span>Nova</span>
          </Link>
          <button
            type="button"
            onClick={() => void handleNewChat()}
            className="rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#0c0c0c] hover:bg-[#ededed] active:scale-[0.98] transition-all"
          >
            + New chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
          {loadingConversations ? (
            <p className="px-3 py-2 text-xs text-[#6b6b6d]">Loading conversations...</p>
          ) : conversations.length === 0 ? (
            <p className="px-3 py-2 text-xs text-[#6b6b6d]">No conversations yet. Start a new chat!</p>
          ) : (
            conversations.map((conversation) => {
              const isActive = conversation.id === activeId;
              const isEditing = editingId === conversation.id;

              return (
                <div
                  key={conversation.id}
                  className={`group flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                    isActive
                      ? "bg-[#1c1c1c] text-white border border-white/15"
                      : "text-[#bcbcbc] hover:bg-white/[0.04] border border-transparent"
                  }`}
                >
                  {isActive && !isEditing && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ background: AI_AVATAR_GRADIENT }}
                    />
                  )}
                  {isEditing ? (
                    <form
                      className="flex flex-1 items-center gap-1"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleRenameSubmit(conversation.id);
                      }}
                    >
                      <input
                        autoFocus
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            setEditingId(null);
                          }
                        }}
                        maxLength={120}
                        className="w-full rounded-md border border-[#ffd400]/50 bg-[#0c0c0c] px-2 py-1 text-xs text-white outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded px-1.5 py-1 text-[11px] font-medium text-[#ffe776] hover:bg-white/10"
                      >
                        Save
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveId(conversation.id);
                          setSidebarOpen(false);
                        }}
                        className="flex-1 truncate text-left py-0.5"
                        title={conversation.title}
                      >
                        {conversation.title}
                      </button>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(conversation.id);
                            setEditingTitle(conversation.title);
                          }}
                          title="Rename conversation"
                          className="rounded p-1 text-[#9e9e9e] hover:bg-white/10 hover:text-white"
                        >
                          &#9998;
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(conversation.id)}
                          title="Delete conversation"
                          className="rounded p-1 text-[#9e9e9e] hover:bg-red-500/20 hover:text-red-300"
                        >
                          &#10005;
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-white/[0.065] px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#efefef]">{session.email}</p>
            <p className="text-[10px] text-[#8b8b8d]">Signed in</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="shrink-0 rounded-full border border-white/15 px-3 py-1 text-[11px] text-[#bcbcbc] hover:border-white/35 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex flex-1 flex-col min-w-0 bg-[#0c0c0c]">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.065] px-4 md:px-6 bg-[#0c0c0c]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open conversations"
              className="rounded-full border border-white/15 px-2.5 py-1 text-xs text-[#efefef] md:hidden"
            >
              &#9776;
            </button>
            <h1 className="truncate text-sm font-medium text-[#fafafa]">
              {activeConversation ? activeConversation.title : "New conversation"}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#9e9e9e]">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                background: "radial-gradient(circle at 35% 35%, #7fff85, #23d92c)",
                boxShadow: "0 0 6px rgba(45, 220, 55, 0.65)",
              }}
              aria-hidden="true"
            />
            <span>Live reasoning</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <div className="mx-auto max-w-3xl space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
              >
                {error}
              </div>
            )}

            {loadingMessages ? (
              <p className="text-center text-xs text-[#8b8b8d] py-10">Loading messages...</p>
            ) : displayedMessages.length === 0 ? (
              <div className="py-10 text-center">
                <div className="mx-auto mb-4 flex justify-center">
                  <RadialLogo className="h-12 w-12" />
                </div>
                <h2 className="text-xl font-medium tracking-tight text-[#fafafa]">
                  Think clearly. Decide confidently
                </h2>
                <p className="mt-1.5 text-sm text-[#9e9e9e]">
                  Ask complex questions. Explore multiple perspectives. Get structured answers.
                </p>
                <div className="mt-7 grid gap-3 sm:grid-cols-3 text-left">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void submitPrompt(prompt)}
                      className="rounded-2xl border border-white/[0.08] bg-[#111111] p-4 text-xs leading-relaxed text-[#bcbcbc] hover:border-white/25 hover:text-[#fafafa] transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              displayedMessages.map((message) => {
                const isUser = message.role === "user";
                return isUser ? (
                  <div key={message.id} className="flex items-start justify-end gap-3">
                    <div className="max-w-[78%] rounded-2xl bg-[#1c1c1c] px-4 py-3 text-sm leading-relaxed text-[#efefef] whitespace-pre-wrap">
                      {message.content}
                    </div>
                    <span
                      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#2b2b2b]"
                      aria-hidden="true"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="#f2f2f2" strokeWidth="1.8" strokeLinecap="round">
                        <circle cx="12" cy="8.5" r="3.2" />
                        <path d="M5.5 19.5c1.3-3 3.7-4.5 6.5-4.5s5.2 1.5 6.5 4.5" />
                      </svg>
                    </span>
                  </div>
                ) : (
                  <div key={message.id} className="flex items-start justify-start gap-3">
                    <span
                      className="mt-0.5 h-8 w-8 shrink-0 rounded-full"
                      style={{ background: AI_AVATAR_GRADIENT }}
                      aria-hidden="true"
                    />
                    <div className="max-w-[78%] rounded-2xl bg-[#1c1c1c] px-4 py-3 text-sm leading-relaxed text-[#efefef] whitespace-pre-wrap">
                      {message.content}
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex items-start gap-3">
                <span
                  className="mt-0.5 h-8 w-8 shrink-0 rounded-full"
                  style={{ background: AI_AVATAR_GRADIENT }}
                  aria-hidden="true"
                />
                <div className="rounded-2xl bg-[#1c1c1c] px-4 py-3 text-xs text-[#9e9e9e] animate-pulse">
                  Structuring response...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="shrink-0 bg-[#0c0c0c] px-4 pb-5 pt-2 md:px-8">
          <form onSubmit={handleFormSubmit} className="mx-auto max-w-3xl relative isolate">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 -bottom-1 -z-10 rounded-2xl opacity-90 blur-[0.4px]"
              style={{ background: GRADIENT_SOLID }}
            />
            <div className="rounded-2xl border border-white/[0.065] bg-[#111111] p-3.5 shadow-[0_2px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.04)]">
              <textarea
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Break down a decision, problem, or idea…"
                maxLength={8000}
                disabled={sending}
                className="max-h-40 min-h-[44px] w-full resize-none bg-transparent px-1 py-1 text-sm text-[#fafafa] placeholder-[#aeaeae] outline-none disabled:opacity-60"
              />

              <div className="mt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeepThink((prev) => !prev)}
                  className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs transition-colors ${
                    deepThink
                      ? "border-[#ffd400]/60 bg-white/[0.08] text-[#ffe776]"
                      : "border-white/25 bg-white/[0.028] text-white hover:bg-white/[0.06]"
                  }`}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 18h6" />
                    <path d="M10 21h4" />
                    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
                  </svg>
                  <span>DeepThink</span>
                </button>

                <span className="text-[11px] text-[#6b6b6d] hidden sm:inline">
                  Enter to send &middot; Shift+Enter for new line
                </span>

                <div className="flex-1" />

                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  aria-label="Send message"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full p-[1.5px] transition-all hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: GRADIENT_SOLID }}
                >
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-[#141414]">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="#fafafa" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 19V5" />
                      <path d="M6 11l6-6 6 6" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
