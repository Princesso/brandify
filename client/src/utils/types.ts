// Mirrors server/src/types.ts — kept as a plain duplicate (no shared package)
// since this is a two-workspace demo app, not a published library.

export interface BrandRules {
  primaryColors: string[];
  aspectRatios: string[];
  overlayPreference: string;
  cropFocus: string;
  toneRules: string;
  summary: string;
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

export type TabContext = "brand-kit" | "blog-linter";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
