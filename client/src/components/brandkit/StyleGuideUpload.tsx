import { DropZone } from "../shared/DropZone";
import { Skeleton } from "../shared/Skeleton";

interface StyleGuideUploadProps {
  extracting: boolean;
  extractError: string | null;
  hasRules: boolean;
  onUpload: (file: File) => void;
}

export function StyleGuideUpload({ extracting, extractError, hasRules, onUpload }: StyleGuideUploadProps) {
  return (
    <section className="animate-fade-in">
      <h2 className="mb-1 text-sm font-semibold text-[#f4f2ef]">Step 1 — Upload Style Guide</h2>
      <p className="mb-3 text-xs text-[#8a8781]">
        Drop in a .pdf, .md, .txt, or .docx style guide. Claude extracts colours, ratios, overlay
        rules, crop focus, and tone guidance.
      </p>

      <DropZone accept=".pdf,.md,.txt,.docx" onFiles={(files) => files[0] && onUpload(files[0])} disabled={extracting}>
        {extracting ? (
          <div className="space-y-2">
            <Skeleton className="mx-auto h-4 w-40" />
            <p className="text-xs text-[#8a8781]">Reading style guide with Claude…</p>
          </div>
        ) : (
          <div className="space-y-1 text-[#a8a5a0]">
            <p className="text-sm font-medium text-[#e8e6e3]">
              {hasRules ? "Drop a new style guide to re-extract" : "Drag & drop your style guide here"}
            </p>
            <p className="text-xs">or click to browse — .pdf, .md, .txt, .docx</p>
          </div>
        )}
      </DropZone>

      {extractError && (
        <p className="mt-2 rounded-md border border-red-900/50 bg-red-950/30 px-3 py-2 text-xs text-red-300">
          {extractError}
        </p>
      )}
    </section>
  );
}
