import { useState, type ReactNode } from "react";
import type { BrandRules } from "../../utils/types";

interface BrandRulesCardProps {
  brandRules: BrandRules;
  onChange: (patch: Partial<BrandRules>) => void;
}

function ColorSwatches({ colors, onChange }: { colors: string[]; onChange: (next: string[]) => void }) {
  const [draft, setDraft] = useState("");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {colors.map((hex, i) => (
        <div key={`${hex}-${i}`} className="flex items-center gap-1.5 rounded-md border border-border bg-bg px-2 py-1">
          <span className="h-3.5 w-3.5 rounded-full border border-white/10" style={{ background: hex }} />
          <span className="font-mono text-xs text-[#c9c6c0]">{hex}</span>
          <button
            type="button"
            onClick={() => onChange(colors.filter((_, idx) => idx !== i))}
            className="text-[#6a6762] hover:text-red-400"
            aria-label={`Remove ${hex}`}
          >
            ×
          </button>
        </div>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && draft.trim()) {
            onChange([...colors, draft.trim()]);
            setDraft("");
          }
        }}
        placeholder="#FF6B35 + Enter"
        className="w-28 rounded-md border border-border bg-bg px-2 py-1 font-mono text-xs text-[#e8e6e3] outline-none focus:border-accent"
      />
    </div>
  );
}

function ChipList({ items, onChange, placeholder }: { items: string[]; onChange: (next: string[]) => void; placeholder: string }) {
  const [draft, setDraft] = useState("");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item, i) => (
        <span key={`${item}-${i}`} className="flex items-center gap-1.5 rounded-full border border-border bg-bg px-2.5 py-1 font-mono text-xs text-[#c9c6c0]">
          {item}
          <button
            type="button"
            onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            className="text-[#6a6762] hover:text-red-400"
            aria-label={`Remove ${item}`}
          >
            ×
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && draft.trim()) {
            onChange([...items, draft.trim()]);
            setDraft("");
          }
        }}
        placeholder={placeholder}
        className="w-24 rounded-md border border-border bg-bg px-2 py-1 font-mono text-xs text-[#e8e6e3] outline-none focus:border-accent"
      />
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-[#6a6762]">
        {label}
      </label>
      {children}
    </div>
  );
}

export function BrandRulesCard({ brandRules, onChange }: BrandRulesCardProps) {
  return (
    <div className="animate-fade-in rounded-xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-accent-blue" />
        <h3 className="text-sm font-semibold text-[#f4f2ef]">Brand Rules</h3>
      </div>

      <p className="mb-4 rounded-lg border border-accent-blue/20 bg-accent-blue/5 p-3 text-sm leading-relaxed text-[#c9c6c0]">
        {brandRules.summary}
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Primary Colours">
          <ColorSwatches colors={brandRules.primaryColors} onChange={(primaryColors) => onChange({ primaryColors })} />
        </Field>

        <Field label="Aspect Ratios">
          <ChipList
            items={brandRules.aspectRatios}
            onChange={(aspectRatios) => onChange({ aspectRatios })}
            placeholder="16:9 + Enter"
          />
        </Field>

        <Field label="Crop Focus">
          <input
            value={brandRules.cropFocus}
            onChange={(e) => onChange({ cropFocus: e.target.value })}
            className="w-full rounded-md border border-border bg-bg px-3 py-1.5 text-sm text-[#e8e6e3] outline-none focus:border-accent"
          />
        </Field>

        <Field label="Overlay / Watermark">
          <input
            value={brandRules.overlayPreference}
            onChange={(e) => onChange({ overlayPreference: e.target.value })}
            className="w-full rounded-md border border-border bg-bg px-3 py-1.5 text-sm text-[#e8e6e3] outline-none focus:border-accent"
          />
        </Field>

        <Field label="Tone & Content Rules">
          <textarea
            value={brandRules.toneRules}
            onChange={(e) => onChange({ toneRules: e.target.value })}
            rows={2}
            className="w-full resize-none rounded-md border border-border bg-bg px-3 py-1.5 text-sm text-[#e8e6e3] outline-none focus:border-accent sm:col-span-2"
          />
        </Field>
      </div>
    </div>
  );
}
