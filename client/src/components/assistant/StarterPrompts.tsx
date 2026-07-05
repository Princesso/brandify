const PROMPTS = [
  "What transformation chain should I use for a WebP hero image?",
  "Explain f_auto vs f_webp",
  "How do I add a text overlay with my brand colour?",
];

export function StarterPrompts({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div className="flex flex-col gap-2 px-1">
      <p className="mb-1 text-xs text-[#6a6762]">Try asking:</p>
      {PROMPTS.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onSelect(prompt)}
          className="rounded-lg border border-border bg-bg px-3 py-2 text-left text-xs text-[#c9c6c0] transition-colors hover:border-accent/50 hover:text-accent"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
