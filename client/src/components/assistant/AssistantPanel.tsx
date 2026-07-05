import { useEffect, useRef, useState } from "react";
import type { UseChat } from "../../hooks/useChat";
import { ChatBubble } from "./ChatBubble";
import { StarterPrompts } from "./StarterPrompts";

interface AssistantPanelProps extends UseChat {
  className?: string;
}

export function AssistantPanel({ messages, sending, error, sendMessage, className = "" }: AssistantPanelProps) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const submit = () => {
    if (!draft.trim() || sending) return;
    sendMessage(draft);
    setDraft("");
  };

  return (
    <aside className={`flex flex-col border-border bg-assistant ${className}`}>
      <div className="flex shrink-0 items-center gap-2.5 border-b border-border px-4 py-3.5">
        <span className={`h-2 w-2 rounded-full bg-accent ${sending ? "animate-pulse-dot" : ""}`} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#f4f2ef]">Brandify Media Engineer</p>
          <p className="text-[10px] text-[#6a6762]">Powered by Cloudinary Skills</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {messages.length === 0 ? (
          <StarterPrompts onSelect={(p) => sendMessage(p)} />
        ) : (
          messages.map((m, i) => <ChatBubble key={i} message={m} />)
        )}

        {sending && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-2.5">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" />
              <span className="text-xs text-[#6a6762]">Thinking…</span>
            </div>
          </div>
        )}

        {error && (
          <p className="rounded-md border border-red-900/50 bg-red-950/30 px-3 py-2 text-xs text-red-300">{error}</p>
        )}
      </div>

      <div className="shrink-0 border-t border-border p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            placeholder="Ask about transformations, delivery, or best practices…"
            className="max-h-32 flex-1 resize-none rounded-md border border-border bg-bg px-3 py-2 text-sm text-[#e8e6e3] outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={submit}
            disabled={!draft.trim() || sending}
            className="shrink-0 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>
    </aside>
  );
}
