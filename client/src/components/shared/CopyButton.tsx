import { useState } from "react";
import { copyToClipboard } from "../../utils/clipboard";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyToClipboard(text);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }
      }}
      className="shrink-0 rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-[#a8a5a0] transition-colors hover:border-accent/50 hover:text-accent"
    >
      {copied ? "Copied!" : label}
    </button>
  );
}
