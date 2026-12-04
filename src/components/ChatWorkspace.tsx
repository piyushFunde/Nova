"use client";

import Link from "next/link";
import { FormEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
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
  "Help me brainstorm 3 project ideas for a portfolio.",
  "Explain how JWT authentication works in simple terms.",
  "Draft a concise weekly study plan for learning Spring Boot.",
];

export function ChatWorkspace({ session, onSignOut }: ChatWorkspaceProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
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
        if (cancelled) {
          return;
        }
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
    if (!activeId) {
      return;
    }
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
    const content = rawContent.trim();
    if (!content || sending) {
      return;
    }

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
        content,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimisticUserMessage]);

      const response = await sendMessage(session.token, targetId, content);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUserMessage.id),
        response.userMessage,
        response.assistantMessage,
      ]);

      const updatedList = await listConversations(session.token);
      setConversations(updatedList);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => !m.id.startsWith("temp-")));
      setDraft(content);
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
    <div className="flex h-screen bg-[#101014] text-[#eeedf3] overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-white/10 bg-[#14131a] transition-transform duration-200 md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-base">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#c3a6ff] text-[#191322] text-sm font-bold">
              N
            </span>
            <span>Nova</span>
          </Link>
          <button
            type="button"
            onClick={() => void handleNewChat()}
            className="rounded-lg border border-white/12 bg-[#1c1a24] px-3 py-1.5 text-xs font-semibold text-[#eeedf3] hover:border-[#c3a6ff]/50 transition-colors"
          >
            + New chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
          {loadingConversations ? (
            <p className="px-3 py-2 text-xs text-[#7d7b87]">Loading conversations...</p>
          ) : conversations.length === 0 ? (
            <p className="px-3 py-2 text-xs text-[#7d7b87]">No conversations yet. Start a new chat!</p>
          ) : (
            conversations.map((conversation) => {
              const isActive = conversation.id === activeId;
              const isEditing = editingId === conversation.id;

              return (
                <div
                  key={conversation.id}
                  className={`group flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                    isActive
                      ? "bg-[#c3a6ff]/15 text-white border border-[#c3a6ff]/30"
                      : "text-[#b6b4c2] hover:bg-white/5 border border-transparent"
                  }`}
                >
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
                        className="w-full rounded-md border border-[#c3a6ff]/50 bg-[#101014] px-2 py-1 text-xs text-white outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded px-1.5 py-1 text-[11px] font-semibold text-[#c3a6ff] hover:bg-white/10"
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
                          className="rounded p-1 text-[#9a98a5] hover:bg-white/10 hover:text-white"
                        >
                          &#9998;
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(conversation.id)}
                          title="Delete conversation"
                          className="rounded p-1 text-[#9a98a5] hover:bg-red-500/20 hover:text-red-300"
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

        <div className="border-t border-white/10 px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#dfdce6]">{session.email}</p>
            <p className="text-[10px] text-[#7d7b87]">Signed in</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="shrink-0 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-[#b6b4c2] hover:border-white/25 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4 md:px-6 bg-[#101014]/90">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open conversations"
              className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-[#cfcdd8] md:hidden"
            >
              &#9776;
            </button>
            <h1 className="truncate text-sm font-semibold text-[#f5f3f8]">
              {activeConversation ? activeConversation.title : "New conversation"}
            </h1>
          </div>
          <span className="text-[11px] text-[#7d7b87]">Nova AI</span>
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
              <p className="text-center text-xs text-[#7d7b87] py-10">Loading messages...</p>
            ) : displayedMessages.length === 0 ? (
              <div className="py-12 text-center">
                <div className="mx-auto mb-4 grid h-11 w-11 place-items-center rounded-xl bg-[#c3a6ff]/15 text-[#c3a6ff] font-bold">
                  N
                </div>
                <h2 className="text-lg font-semibold text-[#f5f3f8]">What would you like to explore?</h2>
                <p className="mt-1.5 text-sm text-[#9a98a5]">
                  Ask a question below or pick a starter prompt to begin.
                </p>
                <div className="mt-6 grid gap-2.5 sm:grid-cols-3 text-left">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void submitPrompt(prompt)}
                      className="rounded-xl border border-white/10 bg-[#17161d] p-3.5 text-xs leading-relaxed text-[#cfcdd8] hover:border-[#c3a6ff]/45 hover:text-white transition-colors"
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
                  <div key={message.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-sm border border-white/10 bg-[#292730] px-4 py-3 text-sm leading-relaxed text-[#f0eef5] whitespace-pre-wrap">
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div key={message.id} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#c3a6ff]/15 text-[#c3a6ff] text-xs font-bold">
                      N
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs font-semibold text-[#dfdce6]">Nova</p>
                      <div className="text-sm leading-relaxed text-[#cfcdd8] whitespace-pre-wrap">
                        {message.content}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#c3a6ff]/15 text-[#c3a6ff] text-xs font-bold">
                  N
                </span>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#dfdce6]">Nova</p>
                  <p className="text-xs text-[#9a98a5] animate-pulse">Thinking...</p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="shrink-0 border-t border-white/10 bg-[#101014] px-4 py-4 md:px-8">
          <form onSubmit={handleFormSubmit} className="mx-auto max-w-3xl">
            <div className="flex items-end gap-2 rounded-2xl border border-white/12 bg-[#17161d] p-2 focus-within:border-[#c3a6ff]/50">
              <textarea
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Nova anything... (Enter to send, Shift+Enter for new line)"
                maxLength={8000}
                disabled={sending}
                className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-[#eeedf3] placeholder-[#777580] outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                aria-label="Send message"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#c3a6ff] text-[#191322] font-bold transition-colors hover:bg-[#d3bbff] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                &uarr;
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
