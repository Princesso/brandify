import { useEffect, useRef, useState } from "react";
import { Nav } from "./components/layout/Nav";
import { Footer } from "./components/layout/Footer";
import { BrandKitTab } from "./components/brandkit/BrandKitTab";
import { BlogLinterTab } from "./components/bloglinter/BlogLinterTab";
import { AssistantPanel } from "./components/assistant/AssistantPanel";
import { useBrandKit } from "./hooks/useBrandKit";
import { useBlogLinter } from "./hooks/useBlogLinter";
import { useChat } from "./hooks/useChat";
import type { TabContext } from "./utils/types";

function App() {
  const [activeTab, setActiveTab] = useState<TabContext>("brand-kit");
  const [mobileView, setMobileView] = useState<"content" | "assistant">("content");

  const brandKit = useBrandKit();
  const linter = useBlogLinter();
  const chat = useChat({
    tab: activeTab,
    brandRules: brandKit.brandRules,
    lastLintResults: linter.results,
  });

  // Surface the Generate Asset Set explanation in the assistant panel, per the
  // "In the AI panel, Claude explains what transformations were applied and
  // why" requirement — without turning /generate-assets into a chat call.
  const lastExplanationRef = useRef<string | null>(null);
  useEffect(() => {
    if (brandKit.assetsExplanation && brandKit.assetsExplanation !== lastExplanationRef.current) {
      lastExplanationRef.current = brandKit.assetsExplanation;
      chat.injectAssistantMessage(brandKit.assetsExplanation);
    }
    // chat is stable across renders (functions from useCallback); only re-run on explanation change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandKit.assetsExplanation]);

  return (
    <div className="flex h-screen flex-col bg-bg">
      <Nav
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setMobileView("content");
        }}
        mobileView={mobileView}
        onShowAssistant={() => setMobileView("assistant")}
      />

      <div className="flex flex-1 overflow-hidden">
        <main
          className={`flex-1 overflow-y-auto p-4 sm:p-6 ${
            mobileView === "assistant" ? "hidden lg:block" : "block"
          }`}
        >
          {activeTab === "brand-kit" ? <BrandKitTab {...brandKit} /> : <BlogLinterTab {...linter} />}
        </main>

        <AssistantPanel
          {...chat}
          className={`w-full shrink-0 lg:flex lg:w-[340px] lg:border-l ${
            mobileView === "assistant" ? "flex" : "hidden"
          }`}
        />
      </div>

      <Footer />
    </div>
  );
}

export default App;
