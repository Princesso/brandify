// Matches Cloudinary delivery URLs embedded in raw markdown or HTML — stops at
// whitespace, quotes, parens, or angle brackets so it doesn't swallow trailing
// markdown/HTML syntax (e.g. the closing `)` of a markdown image link).
const CLOUDINARY_URL_PATTERN = /https?:\/\/res\.cloudinary\.com\/[^\s"'()<>]+/g;

/** Extracts every unique Cloudinary delivery URL found in a blog post body. */
export function extractCloudinaryUrls(content: string): string[] {
  const matches = content.match(CLOUDINARY_URL_PATTERN) ?? [];
  return Array.from(new Set(matches));
}
