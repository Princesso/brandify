import { Router } from "express";
import { callStructured } from "../services/anthropic.js";
import { buildSkillsContext } from "../services/skills.js";
import { extractCloudinaryUrls } from "../utils/extractCloudinaryUrls.js";
import type { IssueCategory, LintResult } from "../types.js";

export const lintBlogRouter = Router();

// ---------------------------------------------------------------------------
// Claude prompt construction
// ---------------------------------------------------------------------------
// Per the skills-pack integration spec, /lint-blog grounds Claude in BOTH
// cloudinary-docs (delivery best practices) and cloudinary-transformations
// (correct transformation syntax) so it can flag and correctly rewrite issues.
function buildSystemPrompt(): string {
  const skillsContext = buildSkillsContext(["cloudinary-docs", "cloudinary-transformations"]);

  return `${skillsContext}

You are Brandify's media engineer reviewing a draft blog post for unoptimized Cloudinary
delivery URLs. For every Cloudinary URL you are given, you must:

1. Identify missing optimizations: no f_auto, no q_auto, hardcoded pixel dimensions instead
   of responsive sizing, deprecated/invalid transformation parameters, or an invalid ordering
   of transformation components.
2. Categorize each issue using exactly one of: MISSING_FORMAT, MISSING_QUALITY,
   HARDCODED_SIZE, NO_RESPONSIVE_WIDTH, DEPRECATED_PARAM, INVALID_CHAIN, OTHER.
3. Produce an optimized replacement URL (same cloud name, public ID, and resource path —
   only the transformation component changes) that fixes every issue you found.
4. Suggest concise, descriptive alt text based on the image's public ID and the
   surrounding markdown/HTML context it appears in.
5. Write a 1-3 sentence explanation citing which Cloudinary best practice informed the fix.

If a URL already follows best practices, return it with an empty issues array and explain
that no changes were needed.`;
}

const ISSUE_CATEGORIES: IssueCategory[] = [
  "MISSING_FORMAT",
  "MISSING_QUALITY",
  "HARDCODED_SIZE",
  "NO_RESPONSIVE_WIDTH",
  "DEPRECATED_PARAM",
  "INVALID_CHAIN",
  "OTHER",
];

const RECORD_LINT_RESULTS_TOOL = {
  name: "record_lint_results",
  description: "Records one lint result per Cloudinary URL found in the post, in the given order.",
  input_schema: {
    type: "object" as const,
    properties: {
      results: {
        type: "array",
        items: {
          type: "object",
          properties: {
            originalUrl: { type: "string" },
            issues: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  category: { type: "string", enum: ISSUE_CATEGORIES },
                  description: { type: "string" },
                },
                required: ["category", "description"],
                additionalProperties: false,
              },
            },
            optimizedUrl: { type: "string" },
            altText: { type: "string" },
            explanation: { type: "string" },
          },
          required: ["originalUrl", "issues", "optimizedUrl", "altText", "explanation"],
          additionalProperties: false,
        },
      },
    },
    required: ["results"],
    additionalProperties: false,
  },
  strict: true,
};

interface LintResultsToolResponse {
  results: LintResult[];
}

lintBlogRouter.post("/", async (req, res) => {
  try {
    const { content } = req.body as { content?: string };

    if (!content || !content.trim()) {
      return res.status(400).json({ error: "No blog post content was provided." });
    }

    const urls = extractCloudinaryUrls(content);

    if (urls.length === 0) {
      return res.json({ results: [] satisfies LintResult[] });
    }

    const userMessage = `Here is the full draft post (for alt-text context):

---
${content}
---

Cloudinary URLs found, in order:
${urls.map((u, i) => `${i + 1}. ${u}`).join("\n")}`;

    const { results } = await callStructured<LintResultsToolResponse>({
      system: buildSystemPrompt(),
      messages: [{ role: "user", content: userMessage }],
      tool: RECORD_LINT_RESULTS_TOOL,
      effort: "medium",
      maxTokens: 4096,
    });

    res.json({ results });
  } catch (error) {
    console.error("[lint-blog]", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to lint the blog post.",
    });
  }
});
