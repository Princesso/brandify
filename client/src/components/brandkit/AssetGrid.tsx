import { CopyButton } from "../shared/CopyButton";
import { Skeleton } from "../shared/Skeleton";
import type { GeneratedAsset } from "../../utils/types";

interface AssetGridProps {
  assets: GeneratedAsset[];
  explanation: string | null;
  generating: boolean;
  generateError: string | null;
  canGenerate: boolean;
  onGenerate: () => void;
}

export function AssetGrid({ assets, explanation, generating, generateError, canGenerate, onGenerate }: AssetGridProps) {
  return (
    <section className="animate-fade-in">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#f4f2ef]">Step 3 — Generate Derived Assets</h2>
      </div>
      <p className="mb-3 text-xs text-[#8a8781]">
        Generates a social thumbnail, blog header, Twitter/X card, Open Graph image, and mobile
        hero for every uploaded image, styled to your brand rules.
      </p>

      <button
        type="button"
        disabled={!canGenerate || generating}
        onClick={onGenerate}
        className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {generating ? "Generating with Claude…" : "Generate Asset Set"}
      </button>

      {!canGenerate && !generating && (
        <p className="mt-2 text-xs text-[#6a6762]">Upload a style guide and at least one image first.</p>
      )}

      {generateError && (
        <p className="mt-2 rounded-md border border-red-900/50 bg-red-950/30 px-3 py-2 text-xs text-red-300">
          {generateError}
        </p>
      )}

      {explanation && !generating && (
        <p className="mt-4 rounded-lg border border-accent-blue/20 bg-accent-blue/5 p-3 text-sm leading-relaxed text-[#c9c6c0]">
          {explanation}
        </p>
      )}

      {generating && (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      )}

      {!generating && assets.length > 0 && (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset, i) => (
            <div key={`${asset.publicId}-${asset.assetType}-${i}`} className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="flex items-center justify-center bg-bg p-3">
                <img
                  src={asset.url}
                  alt={`${asset.label} preview for ${asset.publicId}`}
                  className="max-h-40 rounded-md object-contain"
                  loading="lazy"
                />
              </div>
              <div className="space-y-2 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#f4f2ef]">{asset.label}</span>
                  <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-[#8a8781]">
                    {asset.ratio} · {asset.dimensions}
                  </span>
                </div>
                <p className="truncate font-mono text-[10px] text-[#6a6762]">{asset.publicId}</p>
                <div className="flex items-center gap-1.5">
                  <code className="flex-1 truncate rounded-md border border-border bg-bg px-2 py-1 font-mono text-[10px] text-accent-blue">
                    {asset.url}
                  </code>
                  <CopyButton text={asset.url} />
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={asset.url}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-border px-2.5 py-1 text-[11px] text-[#a8a5a0] transition-colors hover:border-accent/50 hover:text-accent"
                  >
                    Download
                  </a>
                </div>
                <p className="text-xs leading-relaxed text-[#8a8781]">{asset.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
