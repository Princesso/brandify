import type { UseBlogLinter } from "../../hooks/useBlogLinter";
import { Skeleton } from "../shared/Skeleton";
import { LinterResults } from "./LinterResults";

export function BlogLinterTab(linter: UseBlogLinter) {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 pb-12">
      <section className="animate-fade-in">
        <h2 className="mb-1 text-sm font-semibold text-[#f4f2ef]">Blog Asset Linter</h2>
        <textarea
          value={linter.content}
          onChange={(e) => linter.setContent(e.target.value)}
          placeholder="Paste your draft blog post here — markdown or HTML..."
          className="min-h-[300px] w-full resize-y rounded-xl border border-border bg-surface p-4 font-mono text-sm text-[#e8e6e3] outline-none focus:border-accent"
        />
        <p className="mt-1.5 text-xs text-[#6a6762]">
          Detects Cloudinary URLs and rewrites them with delivery best practices
        </p>

        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            disabled={!linter.content.trim() || linter.scanning}
            onClick={linter.scan}
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {linter.scanning ? "Scanning with Claude…" : "Scan Post"}
          </button>
        </div>

        {linter.error && (
          <p className="mt-2 rounded-md border border-red-900/50 bg-red-950/30 px-3 py-2 text-xs text-red-300">
            {linter.error}
          </p>
        )}
      </section>

      {linter.scanning && (
        <div className="space-y-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      )}

      {!linter.scanning && linter.results && (
        <LinterResults content={linter.content} results={linter.results} onUpdateResult={linter.updateResult} />
      )}
    </div>
  );
}
