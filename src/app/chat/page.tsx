"use client";

import { useSyncExternalStore } from "react";
import { AuthPanel } from "@/components/AuthPanel";
import { ChatWorkspace } from "@/components/ChatWorkspace";
import {
  AuthSession,
  clearStoredSession,
  getSessionSnapshot,
  parseStoredSession,
  saveStoredSession,
  subscribeToSession,
} from "@/services/api";

const EMPTY_SERVER_SNAPSHOT = "__server__";

export default function ChatPage() {
  const rawSession = useSyncExternalStore(
    subscribeToSession,
    getSessionSnapshot,
    () => EMPTY_SERVER_SNAPSHOT,
  );

  if (rawSession === EMPTY_SERVER_SNAPSHOT) {
    return (
      <div className="min-h-screen bg-[#101014] text-[#9a98a5] grid place-items-center text-xs">
        Loading Nova...
      </div>
    );
  }

  const session = parseStoredSession(rawSession);

  function handleAuthenticated(nextSession: AuthSession) {
    saveStoredSession(nextSession);
  }

  function handleSignOut() {
    clearStoredSession();
  }

  if (!session) {
    return <AuthPanel onAuthenticated={handleAuthenticated} />;
  }

  return <ChatWorkspace session={session} onSignOut={handleSignOut} />;
}
