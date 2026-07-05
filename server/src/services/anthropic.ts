import Anthropic from "@anthropic-ai/sdk";
import type { MessageParam, Tool } from "@anthropic-ai/sdk/resources/messages";

// ---------------------------------------------------------------------------
// Claude client
// ---------------------------------------------------------------------------
// Model is configurable via env so this can be swapped to a newer Claude
// release (e.g. claude-opus-4-8 or claude-sonnet-5) without touching call
// sites. Defaults to claude-sonnet-4-6 per the original project brief.
export const CLAUDE_MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-4-6";

let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error(
        "ANTHROPIC_API_KEY is not set. Add it to your .env file at the project root.",
      );
    }
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

/**
 * Forces Claude to respond via a single tool call with a strict JSON schema,
 * then returns the already-parsed `tool_use.input`. This is more reliable
 * than asking the model to "return JSON" in prose and regex-extracting it —
 * the API validates the shape before it ever reaches us.
 *
 * We intentionally do NOT enable extended/adaptive thinking on these calls:
 * forcing a specific tool_choice alongside thinking is the kind of API
 * combination that varies by model version, so structured-extraction calls
 * stay thinking-off and lean on `output_config.effort` for reasoning depth.
 */
export async function callStructured<T>(opts: {
  system: string;
  messages: MessageParam[];
  tool: Tool;
  effort?: "low" | "medium" | "high";
  maxTokens?: number;
}): Promise<T> {
  const anthropic = getAnthropicClient();

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: opts.maxTokens ?? 4096,
    system: [
      {
        type: "text",
        text: opts.system,
        cache_control: { type: "ephemeral" },
      },
    ],
    tools: [opts.tool],
    tool_choice: { type: "tool", name: opts.tool.name },
    output_config: { effort: opts.effort ?? "medium" },
    messages: opts.messages,
  });

  const toolUse = response.content.find((block) => block.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error(
      `Claude did not return the expected "${opts.tool.name}" tool call (stop_reason: ${response.stop_reason}).`,
    );
  }

  return toolUse.input as T;
}

/**
 * Freeform conversational call for the AI assistant panel. Uses adaptive
 * thinking (Claude decides when reasoning depth actually helps) since there
 * is no forced tool_choice to conflict with it.
 */
export async function callChat(opts: {
  system: string;
  messages: MessageParam[];
  maxTokens?: number;
}): Promise<{ text: string }> {
  const anthropic = getAnthropicClient();

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: opts.maxTokens ?? 2048,
    system: [
      {
        type: "text",
        text: opts.system,
        cache_control: { type: "ephemeral" },
      },
    ],
    thinking: { type: "adaptive" },
    output_config: { effort: "medium" },
    messages: opts.messages,
  });

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("\n")
    .trim();

  return { text };
}
