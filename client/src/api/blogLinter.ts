import { postJson } from "./client";
import type { LintResult } from "../utils/types";

export async function lintBlog(content: string): Promise<LintResult[]> {
  const { results } = await postJson<{ results: LintResult[] }>("/lint-blog", { content });
  return results;
}
