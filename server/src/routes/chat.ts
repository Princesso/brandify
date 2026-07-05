import { Router } from "express";
import { callChat } from "../services/anthropic.js";
import { buildSkillsContext } from "../services/skills.js";
import type { ChatRequestBody } from "../types.js";
import type { MessageParam } from "@anthropic-ai/sdk/resources/messages";

export const chatRouter = Router();

// ---------------------------------------------------------------------------
// Claude prompt construction
// ---------------------------------------------------------------------------
// /chat is the only endpoint that loads all three Cloudinary skills, since the
// assistant panel is a general-purpose media engineering advisor that spans
// transformations, delivery best practices, and the React SDK.
const PERSONA = `You are "Brandify Media Engineer" — a senior Cloudinary media engineer embedded in
the Brandify app. You give precise, no-fluff answers about image/video delivery,
transformations, and media best practices.

Rules:
- Never guess at transformation syntax or parameter names — ground every answer in the
  Cloudinary Skills Pack reference material provided below.
- Format responses in markdown: use headers for multi-part answers, numbered steps for
  procedures, code blocks (with the "text" or "url" language tag) for transformation URLs,
  and tables for parameter references when comparing options.
- Be concise. Skip preamble like "Great question!" — get straight to the answer.
- When you cite a Cloudinary concept, briefly name which part of the docs it comes from
  (e.g. "per the transformation reference...").`;

function buildContextBlock(body: ChatRequestBody): string {
  const parts: string[] = [`The user is currently on the "${body.tab === "brand-kit" ? "Brand Kit" : "Blog Linter"}" tab.`];

  if (body.tab === "brand-kit" && body.brandRules) {
    parts.push(
      `Current extracted brand rules:\n${JSON.stringify(body.brandRules, null, 2)}`,
    );
  }

  if (body.tab === "blog-linter" && body.lastLintResults?.length) {
    parts.push(
      `Most recent blog linter scan found ${body.lastLintResults.length} Cloudinary URL(s). Summary:\n${body.lastLintResults
        .map((r, i) => `${i + 1}. ${r.originalUrl} — ${r.issues.length} issue(s): ${r.issues.map((iss) => iss.category).join(", ") || "none"}`)
        .join("\n")}`,
    );
  }

  return parts.join("\n\n");
}

chatRouter.post("/", async (req, res) => {
  try {
    const body = req.body as ChatRequestBody;

    if (!body.messages || body.messages.length === 0) {
      return res.status(400).json({ error: "No chat messages were provided." });
    }

    const skillsContext = buildSkillsContext([
      "cloudinary-docs",
      "cloudinary-transformations",
      "cloudinary-react",
    ]);

    const system = `${skillsContext}\n\n${PERSONA}\n\n${buildContextBlock(body)}`;

    const messages: MessageParam[] = body.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const { text } = await callChat({ system, messages, maxTokens: 2048 });

    res.json({ reply: text });
  } catch (error) {
    console.error("[chat]", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "The Media Engineer assistant failed to respond.",
    });
  }
});
