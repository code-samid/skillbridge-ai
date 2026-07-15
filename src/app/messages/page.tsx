"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { useConversationThreads, useConversation, useSendMessage } from "@/hooks/useMessages";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function MessagesPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-5xl px-6 py-12 text-text-muted">Loading…</main>}>
      <MessagesContent />
    </Suspense>
  );
}

function MessagesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const withUserId = searchParams.get("with") ?? undefined;
  const { user } = useCurrentUser();

  const { data: threads } = useConversationThreads();
  const { data: messages } = useConversation(withUserId);
  const sendMessage = useSendMessage();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || !withUserId) return;
    sendMessage.mutate(
      { recipient: withUserId, content: draft.trim() },
      { onSuccess: () => setDraft("") }
    );
  }

  const activeThread = threads?.find((t) => t.otherUser._id === withUserId);
  const activeName = activeThread?.otherUser.name ?? "Conversation";

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="mb-8 font-display text-3xl font-semibold text-text-primary">Messages</h1>

      <div className="grid grid-cols-1 gap-0 overflow-hidden rounded-xl2 border border-border shadow-soft md:grid-cols-[280px_1fr]">
        <aside className="border-b border-border bg-card md:border-b-0 md:border-r">
          {!threads || threads.length === 0 ? (
            <p className="p-5 text-sm text-text-muted">No conversations yet.</p>
          ) : (
            <ul className="max-h-[500px] overflow-y-auto">
              {threads.map((thread) => (
                <li key={thread._id}>
                  <button
                    onClick={() => router.push(`/messages?with=${thread.otherUser._id}`)}
                    className={cn(
                      "flex w-full flex-col items-start gap-0.5 border-b border-border px-4 py-3 text-left transition-colors hover:bg-hover-bg",
                      thread.otherUser._id === withUserId && "bg-hover-bg"
                    )}
                  >
                    <span className="flex w-full items-center justify-between text-sm font-medium text-text-primary">
                      {thread.otherUser.name}
                      {thread.unreadCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs text-white">
                          {thread.unreadCount}
                        </span>
                      )}
                    </span>
                    <span className="line-clamp-1 text-xs text-text-muted">
                      {thread.lastMessage.content}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <div className="flex flex-col bg-card">
          {!withUserId ? (
            <div className="flex flex-1 items-center justify-center p-10">
              <EmptyState title="Select a conversation" description="Choose someone from the list to see your message history." />
            </div>
          ) : (
            <>
              <div className="border-b border-border px-5 py-3.5">
                <p className="font-medium text-text-primary">{activeName}</p>
              </div>
              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-5" style={{ maxHeight: 420 }}>
                {messages?.map((msg) => {
                  const isOwn =
                    (typeof msg.sender === "string" ? msg.sender : msg.sender?.toString()) ===
                    user?.id;
                  return (
                    <div
                      key={msg._id.toString()}
                      className={cn("flex", isOwn ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[75%] rounded-xl px-3.5 py-2 text-sm",
                          isOwn ? "bg-brand text-white" : "bg-hover-bg text-text-primary"
                        )}
                      >
                        {msg.content}
                      </div>
                    </div>
                  );
                })}
              </div>
              <form onSubmit={handleSend} className="flex gap-2 border-t border-border p-4">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type a message…"
                  className="flex-1 rounded-lg border border-input bg-paper px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-brand"
                />
                <button
                  type="submit"
                  disabled={sendMessage.isPending}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
