import type { TabContext } from "../../utils/types";

interface NavProps {
  activeTab: TabContext;
  onTabChange: (tab: TabContext) => void;
  mobileView: "content" | "assistant";
  onShowAssistant: () => void;
}

const TABS: { id: TabContext; label: string }[] = [
  { id: "brand-kit", label: "Brand Kit" },
  { id: "blog-linter", label: "Blog Linter" },
];

export function Nav({ activeTab, onTabChange, mobileView, onShowAssistant }: NavProps) {
  return (
    <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
      <div className="flex items-center gap-2 py-3.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent font-mono text-sm font-bold text-bg">
          B
        </div>
        <span className="font-semibold tracking-tight text-[#f4f2ef]">Brandify</span>
      </div>

      <nav className="flex items-center gap-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id && mobileView === "content";
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-accent/15 text-accent"
                  : "text-[#a8a5a0] hover:bg-white/5 hover:text-[#e8e6e3]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onShowAssistant}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors lg:hidden ${
            mobileView === "assistant"
              ? "bg-accent/15 text-accent"
              : "text-[#a8a5a0] hover:bg-white/5 hover:text-[#e8e6e3]"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Assistant
        </button>
      </nav>
    </header>
  );
}
