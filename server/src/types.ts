// Shared request/response shapes between the Express backend and the React frontend.
// Keep this in sync with client/src/utils/types.ts.

export interface BrandRules {
  primaryColors: string[]; // hex codes, e.g. "#FF6B35"
  aspectRatios: string[]; // e.g. "1:1", "16:9"
  overlayPreference: string; // free text description of watermark/overlay rules
  cropFocus: string; // e.g. "faces", "center", "product"
  toneRules: string; // free text tone/content guidance
  summary: string; // one-paragraph plain-English summary of the extracted rules
}

export interface UploadedImage {
  publicId: string;
  url: string;
  width: number;
  height: number;
  format: string;
}

export type AssetType =
  | "social_thumbnail"
  | "blog_header"
  | "twitter_card"
  | "open_graph"
  | "mobile_hero";

export interface GeneratedAsset {
  publicId: string;
  assetType: AssetType;
  label: string;
  ratio: string;
  dimensions: string;
  url: string;
  explanation: string;
}

export interface GenerateAssetsResponse {
  assets: GeneratedAsset[];
  explanation: string;
}

export type IssueCategory =
  | "MISSING_FORMAT"
  | "MISSING_QUALITY"
  | "HARDCODED_SIZE"
  | "NO_RESPONSIVE_WIDTH"
  | "DEPRECATED_PARAM"
  | "INVALID_CHAIN"
  | "OTHER";

export interface LintIssue {
  category: IssueCategory;
  description: string;
}

export interface LintResult {
  originalUrl: string;
  issues: LintIssue[];
  optimizedUrl: string;
  altText: string;
  explanation: string;
}

export interface LintBlogResponse {
  results: LintResult[];
}

export type TabContext = "brand-kit" | "blog-linter";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequestBody {
  messages: ChatMessage[];
  tab: TabContext;
  brandRules?: BrandRules | null;
  lastLintResults?: LintResult[] | null;
}
