import { Router } from "express";
import mammoth from "mammoth";
import { callStructured } from "../services/anthropic.js";
import type { BrandRules } from "../types.js";
import type { MessageParam, Tool } from "@anthropic-ai/sdk/resources/messages";

export const brandRulesRouter = Router();

// ---------------------------------------------------------------------------
// Claude prompt construction
// ---------------------------------------------------------------------------
// System prompt: skills context (none needed here — this route is about
// reading a style guide document, not Cloudinary transformation syntax) is
// intentionally omitted per the route -> skill mapping in the project brief.
// Persona + task instructions follow.
const SYSTEM_PROMPT = `You are Brandify's brand strategist. A user has uploaded their company's style guide
(as plain text, or as a PDF/Word document). Read it carefully and extract concrete,
actionable brand rules that a media pipeline can apply mechanically to images.

Be conservative: only report a rule if the document actually states or clearly implies it.
For anything not specified, make a sensible, clearly-labeled default and say so in the summary
(e.g. "no watermark preference stated — defaulting to none").`;

// Tool schema forces Claude to return well-typed brand rules instead of prose
// we'd otherwise have to parse — see services/anthropic.ts for why we use
// tool_choice instead of asking for JSON in free text.
const RECORD_BRAND_RULES_TOOL: Tool = {
  name: "record_brand_rules",
  description:
    "Records the structured brand rules extracted from the uploaded style guide.",
  input_schema: {
    type: "object",
    properties: {
      primaryColors: {
        type: "array",
        items: { type: "string" },
        description: "Primary brand colour hex codes, e.g. ['#FF6B35', '#0D0D0D'].",
      },
      aspectRatios: {
        type: "array",
        items: { type: "string" },
        description: "Preferred image aspect ratios, e.g. ['1:1', '16:9'].",
      },
      overlayPreference: {
        type: "string",
        description: "Watermark/logo overlay preference, in one sentence.",
      },
      cropFocus: {
        type: "string",
        description: "Preferred crop focus/gravity, e.g. 'faces', 'product center', 'auto'.",
      },
      toneRules: {
        type: "string",
        description: "Tone and content guidance in one or two sentences.",
      },
      summary: {
        type: "string",
        description: "A short plain-English summary of everything extracted, including any defaults assumed.",
      },
    },
    required: [
      "primaryColors",
      "aspectRatios",
      "overlayPreference",
      "cropFocus",
      "toneRules",
      "summary",
    ],
    additionalProperties: false,
  },
  strict: true,
};

brandRulesRouter.post("/", async (req, res) => {
  try {
    const { text, base64, mimeType } = req.body as {
      text?: string;
      base64?: string;
      mimeType?: string;
    };

    let documentText = text?.trim() ?? "";

    if (!documentText && base64 && mimeType) {
      if (mimeType === "application/pdf") {
        // Claude reads PDFs natively (layout, tables, images) — no server-side
        // text extraction needed.
        documentText = "__PDF_NATIVE__";
      } else if (
        mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        const buffer = Buffer.from(base64, "base64");
        const { value } = await mammoth.extractRawText({ buffer });
        documentText = value.trim();
      }
    }

    if (!documentText) {
      return res.status(400).json({
        error:
          "No readable content found in the uploaded style guide. Please upload a .txt, .md, .pdf, or .docx file.",
      });
    }

    const userContent: MessageParam["content"] =
      documentText === "__PDF_NATIVE__" && base64
        ? [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: "application/pdf",
                data: base64,
              },
            },
            {
              type: "text",
              text: "Extract the brand rules from this style guide PDF.",
            },
          ]
        : [
            {
              type: "text",
              text: `Extract the brand rules from this style guide:\n\n${documentText}`,
            },
          ];

    const brandRules = await callStructured<BrandRules>({
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userContent }],
      tool: RECORD_BRAND_RULES_TOOL,
      effort: "medium",
    });

    res.json({ brandRules });
  } catch (error) {
    console.error("[extract-brand-rules]", error);
    res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Failed to extract brand rules from the style guide.",
    });
  }
});
