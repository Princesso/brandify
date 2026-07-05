import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Reads the Cloudinary Skills Pack (installed via `npx skills add cloudinary-devs/skills`)
// from disk at runtime so the Claude system prompt always reflects whatever is
// checked into .agents/skills/ — no build step, no copy-pasting docs into code.

const __dirname = dirname(fileURLToPath(import.meta.url));

// src/services -> src -> server -> repo root -> .agents/skills
const SKILLS_DIR = resolve(__dirname, "../../../.agents/skills");

export type SkillName =
  | "cloudinary-docs"
  | "cloudinary-transformations"
  | "cloudinary-react";

const cache = new Map<SkillName, string>();

function readSkillFile(name: SkillName): string {
  const path = resolve(SKILLS_DIR, name, "SKILL.md");
  try {
    return readFileSync(path, "utf-8");
  } catch {
    console.warn(
      `[skills] Could not read ${path}. Run "npx skills add cloudinary-devs/skills" from the repo root.`,
    );
    return "";
  }
}

/** Loads (and caches) the raw SKILL.md content for a single skill. */
export function loadSkill(name: SkillName): string {
  if (!cache.has(name)) {
    cache.set(name, readSkillFile(name));
  }
  return cache.get(name) ?? "";
}

/**
 * Builds the reference-context block for one or more skills, wrapped so Claude
 * can clearly tell "grounding material" apart from "instructions for this turn".
 * Per the skills pack convention, this is meant to be PREPENDED to the system
 * prompt, not appended after the persona/instructions.
 */
export function buildSkillsContext(names: SkillName[]): string {
  const sections = names
    .map((name) => loadSkill(name))
    .filter((content) => content.length > 0)
    .map(
      (content, i) =>
        `<cloudinary_skill index="${i + 1}">\n${content}\n</cloudinary_skill>`,
    );

  if (sections.length === 0) return "";

  return `The following Cloudinary Skills Pack documents are authoritative reference material. Ground every claim about Cloudinary transformations, delivery URLs, and best practices in this content — do not guess at transformation syntax.\n\n${sections.join("\n\n")}`;
}
