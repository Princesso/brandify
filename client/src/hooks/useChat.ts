import { useCallback, useState } from "react";
import { sendChatMessage } from "../api/chat";
import type { BrandRules, ChatMessage, LintResult, TabContext } from "../utils/types";

interface UseChatOptions {
  tab: TabContext;
  brandRules: BrandRules | null;
  lastLintResults: LintResult[] | null;
}

export function useChat({ tab, brandRules, lastLintResults }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const nextMessages: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
      setMessages(nextMessages);
      setSending(true);
      setError(null);

      try {
        const reply = await sendChatMessage({
          messages: nextMessages,
          tab,
          brandRules,
          lastLintResults,
        });
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "The Media Engineer assistant failed to respond.",
        );
      } finally {
        setSending(false);
      }
    },
    [messages, tab, brandRules, lastLintResults],
  );

  /** Surfaces backend-generated explanations (e.g. from Generate Asset Set) as an assistant turn. */
  const injectAssistantMessage = useCallback((text: string) => {
    setMessages((prev) => [...prev, { role: "assistant", content: text }]);
  }, []);

  return { messages, sending, error, sendMessage, injectAssistantMessage };
}

export type UseChat = ReturnType<typeof useChat>;
