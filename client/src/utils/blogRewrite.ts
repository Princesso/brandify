import type { LintResult } from "./types";

/** Replaces every original Cloudinary URL in the post with its optimized replacement. */
export function rewritePost(content: string, results: LintResult[]): string {
  return results.reduce(
    (acc, result) => acc.split(result.originalUrl).join(result.optimizedUrl),
    content,
  );
}

export function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
