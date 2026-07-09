import { Router } from "express";
import { callStructured } from "../services/anthropic.js";
import { buildSkillsContext } from "../services/skills.js";
import { buildDeliveryUrl } from "../services/cloudinary.js";
import type { AssetType, BrandRules, GeneratedAsset, UploadedImage } from "../types.js";

export const generateAssetsRouter = Router();

const ASSET_PRESETS: Array<{ type: AssetType; label: string; ratio: string; dimensions: string }> = [
  { type: "social_thumbnail", label: "Social Media Thumbnail", ratio: "1:1", dimensions: "400x400" },
  { type: "blog_header", label: "Blog Header", ratio: "16:9", dimensions: "1200x630" },
  { type: "twitter_card", label: "Twitter/X Card", ratio: "2:1", dimensions: "1200x600" },
  { type: "open_graph", label: "Open Graph Image", ratio: "1.91:1", dimensions: "1200x627" },
  { type: "mobile_hero", label: "Mobile Hero", ratio: "9:16", dimensions: "1080x1920" },
];

// ---------------------------------------------------------------------------
// Claude prompt construction
// ---------------------------------------------------------------------------
// Per the skills-pack integration spec, /generate-assets grounds Claude in the
// cloudinary-transformations skill only (not cloudinary-docs/-react) — this
// endpoint is purely about building correct transformation chains.
function buildSystemPrompt(): string {
  const skillsContext = buildSkillsContext(["cloudinary-transformations"]);

  return `${skillsContext}

You are Brandify's media engineer. Given a brand's rules and five fixed preset asset
types, design ONE Cloudinary transformation chain per preset that will be re-used
across every image the brand uploads (so it must not reference any specific image).

Requirements for every transformation chain:
- Use "c_fill,g_auto" (or another explicit gravity) for cropping to the preset's aspect ratio.
- ALWAYS end the chain with "/f_auto/q_auto" for format and quality optimization.
- If the brand rules specify a primary colour and a watermark/overlay preference, encode a
  TEXT overlay component only (e.g. "l_text:Arial_40:BRAND,co_rgb:<hex>,g_south,y_20") —
  only when the brand rules actually call for an overlay. Do not invent an overlay otherwise.
- NEVER reference a logo image overlay (e.g. "l_<public_id>") for a brand name, company, or
  logo — no logo assets are uploaded to Cloudinary in this pipeline, so any such public ID
  would not exist and would break the entire delivery URL with a 400 error. If the brand rules
  call for a logo watermark specifically (not just any text), use a text overlay of the brand
  name instead and note the substitution in the explanation.
- Return the transformation as a raw, slash-delimited Cloudinary URL component string —
  never a full URL, never markdown, never a code fence.

Produce exactly one entry per preset, in the order given, plus one overall explanation
(2-4 sentences) that cites the specific brand rules driving your choices.`;
}

interface AssetTemplate {
  assetType: AssetType;
  label: string;
  ratio: string;
  dimensions: string;
  transformation: string;
  explanation: string;
}

interface AssetTemplatesToolResult {
  assets: AssetTemplate[];
  overallExplanation: string;
}

const RECORD_ASSET_TEMPLATES_TOOL = {
  name: "record_asset_templates",
  description:
    "Records the five reusable Cloudinary transformation templates, one per preset asset type.",
  input_schema: {
    type: "object" as const,
    properties: {
      assets: {
        type: "array",
        description: "Exactly five entries, one per preset asset type, in the order provided.",
        items: {
          type: "object",
          properties: {
            assetType: {
              type: "string",
              enum: ASSET_PRESETS.map((p) => p.type),
            },
            label: { type: "string" },
            ratio: { type: "string" },
            dimensions: { type: "string" },
            transformation: {
              type: "string",
              description:
                "Raw Cloudinary transformation string, e.g. c_fill,g_auto,w_400,h_400/f_auto/q_auto",
            },
            explanation: {
              type: "string",
              description: "1-2 sentences on why this transformation was chosen, citing brand rules.",
            },
          },
          required: ["assetType", "label", "ratio", "dimensions", "transformation", "explanation"],
          additionalProperties: false,
        },
      },
      overallExplanation: {
        type: "string",
        description: "2-4 sentence summary citing the brand rules that drove the design choices.",
      },
    },
    required: ["assets", "overallExplanation"],
    additionalProperties: false,
  },
  strict: true,
};

generateAssetsRouter.post("/", async (req, res) => {
  try {
    const { brandRules, images } = req.body as {
      brandRules: BrandRules;
      images: UploadedImage[];
    };

    if (!brandRules) {
      return res.status(400).json({ error: "Missing brand rules." });
    }
    if (!images || images.length === 0) {
      return res.status(400).json({ error: "No uploaded images to generate assets for." });
    }

    const presetSummary = ASSET_PRESETS.map(
      (p) => `- ${p.label} (${p.type}): ${p.ratio}, ${p.dimensions}`,
    ).join("\n");

    const userMessage = `Brand rules:
- Primary colours: ${brandRules.primaryColors.join(", ") || "none specified"}
- Preferred aspect ratios: ${brandRules.aspectRatios.join(", ") || "none specified"}
- Overlay/watermark preference: ${brandRules.overlayPreference || "none specified"}
- Crop focus: ${brandRules.cropFocus || "auto"}
- Tone rules: ${brandRules.toneRules || "none specified"}

Preset asset types to design transformation chains for:
${presetSummary}`;

    const { assets: templates, overallExplanation } =
      await callStructured<AssetTemplatesToolResult>({
        system: buildSystemPrompt(),
        messages: [{ role: "user", content: userMessage }],
        tool: RECORD_ASSET_TEMPLATES_TOOL,
        effort: "high",
        maxTokens: 4096,
      });

    // Fan the shared templates out across every uploaded image.
    const assets: GeneratedAsset[] = images.flatMap((image) =>
      templates.map((template) => ({
        publicId: image.publicId,
        assetType: template.assetType,
        label: template.label,
        ratio: template.ratio,
        dimensions: template.dimensions,
        url: buildDeliveryUrl(image.publicId, template.transformation),
        explanation: template.explanation,
      })),
    );

    res.json({ assets, explanation: overallExplanation });
  } catch (error) {
    console.error("[generate-assets]", error);
    res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Failed to generate the derived asset set.",
    });
  }
});
