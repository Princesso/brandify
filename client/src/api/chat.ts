import { postJson } from "./client";
import type { BrandRules, ChatMessage, LintResult, TabContext } from "../utils/types";

export interface ChatRequestBody {
  messages: ChatMessage[];
  tab: TabContext;
  brandRules?: BrandRules | null;
  lastLintResults?: LintResult[] | null;
}

export async function sendChatMessage(body: ChatRequestBody): Promise<string> {
  const { reply } = await postJson<{ reply: string }>("/chat", body);
  return reply;
}
