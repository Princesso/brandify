import { useState } from "react";
import { CopyButton } from "../shared/CopyButton";
import { copyToClipboard } from "../../utils/clipboard";
import { downloadMarkdown, rewritePost } from "../../utils/blogRewrite";
import type { LintResult } from "../../utils/types";

interface LinterResultsProps {
  content: string;
  results: LintResult[];
  onUpdateResult: (index: number, patch: Partial<LintResult>) => void;
}

const CATEGORY_LABEL: Record<string, string> = {
  MISSING_FORMAT: "Missing format",
  MISSING_QUALITY: "Missing quality",
  HARDCODED_SIZE: "Hardcoded size",
  NO_RESPONSIVE_WIDTH: "No responsive width",
  DEPRECATED_PARAM: "Deprecated param",
  INVALID_CHAIN: "Invalid chain",
  OTHER: "Other",
};

export function LinterResults({ content, results, onUpdateResult }: LinterResultsProps) {
  const [copiedPost, setCopiedPost] = useState(false);

  if (results.length === 0) {
    return (
      <div className="animate-fade-in rounded-xl border border-border bg-surface p-6 text-center text-sm text-[#8a8781]">
        No Cloudinary URLs (res.cloudinary.com) were found in this post.
      </div>
    );
  }

  const issuesFlagged = results.reduce((sum, r) => sum + r.issues.length, 0);
  const autoFixed = results.filter((r) => r.issues.length > 0).length;

  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-[#c9c6c0]">
          <strong className="text-[#f4f2ef]">{results.length}</strong> URL{results.length === 1 ? "" : "s"} found
        </span>
        <span className="rounded-full border border-amber-900/40 bg-amber-950/20 px-3 py-1 text-xs text-amber-300">
          <strong>{issuesFlagged}</strong> issue{issuesFlagged === 1 ? "" : "s"} flagged
        </span>
        <span className="rounded-full border border-emerald-900/40 bg-emerald-950/20 px-3 py-1 text-xs text-emerald-300">
          <strong>{autoFixed}</strong> auto-fixed
        </span>

        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={async () => {
              const ok = await copyToClipboard(rewritePost(content, results));
              if (ok) {
                setCopiedPost(true);
                setTimeout(() => setCopiedPost(false), 1500);
              }
            }}
            className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-[#c9c6c0] transition-colors hover:border-accent/50 hover:text-accent"
          >
            {copiedPost ? "Copied post!" : "Copy Rewritten Post"}
          </button>
          <button
            type="button"
            onClick={() => downloadMarkdown("rewritten-post.md", rewritePost(content, results))}
            className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-bg transition-opacity hover:opacity-90"
          >
            Export as Markdown
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {results.map((result, i) => (
          <div key={`${result.originalUrl}-${i}`} className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="border-b border-border bg-red-950/10 px-4 py-2">
              <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-red-400/80">Original URL</p>
              <code className="block truncate font-mono text-xs text-red-300">{result.originalUrl}</code>
            </div>

            {result.issues.length > 0 && (
              <div className="border-b border-border px-4 py-3">
                <ul className="space-y-1.5">
                  {result.issues.map((issue, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#c9c6c0]">
                      <span className="mt-0.5 shrink-0 rounded border border-accent-blue/30 bg-accent-blue/10 px-1.5 py-0.5 font-mono text-[10px] text-accent-blue">
                        {CATEGORY_LABEL[issue.category] ?? issue.category}
                      </span>
                      <span>{issue.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="border-b border-border bg-emerald-950/10 px-4 py-2">
              <div className="mb-1 flex items-center justify-between">
                <p className="text-[10px] font-medium uppercase tracking-wide text-emerald-400/80">Optimized URL</p>
                <CopyButton text={result.optimizedUrl} />
              </div>
              <code className="block truncate font-mono text-xs text-emerald-300">{result.optimizedUrl}</code>
            </div>

            <div className="space-y-2 px-4 py-3">
              <div>
                <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-[#6a6762]">Alt text</p>
                <input
                  value={result.altText}
                  onChange={(e) => onUpdateResult(i, { altText: e.target.value })}
                  className="w-full rounded-md border border-border bg-bg px-2 py-1 text-xs italic text-[#c9c6c0] outline-none focus:border-accent"
                />
              </div>
              <p className="text-xs leading-relaxed text-[#8a8781]">{result.explanation}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
