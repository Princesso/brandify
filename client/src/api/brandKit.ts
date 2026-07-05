import { postForm, postJson } from "./client";
import { readFileAsBase64, readFileAsText } from "../utils/readFile";
import type { BrandRules, GeneratedAsset, UploadedImage } from "../utils/types";

const PLAIN_TEXT_TYPES = new Set(["text/plain", "text/markdown", "text/x-markdown"]);

export async function extractBrandRules(file: File): Promise<BrandRules> {
  const isPlainText =
    PLAIN_TEXT_TYPES.has(file.type) || /\.(md|txt)$/i.test(file.name);

  const payload = isPlainText
    ? { text: await readFileAsText(file) }
    : { base64: await readFileAsBase64(file), mimeType: file.type };

  const { brandRules } = await postJson<{ brandRules: BrandRules }>(
    "/extract-brand-rules",
    payload,
  );
  return brandRules;
}

export async function uploadImages(files: File[]): Promise<UploadedImage[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append("images", file));

  const { images } = await postForm<{ images: UploadedImage[] }>("/upload-images", formData);
  return images;
}

export async function generateAssets(
  brandRules: BrandRules,
  images: UploadedImage[],
): Promise<{ assets: GeneratedAsset[]; explanation: string }> {
  return postJson("/generate-assets", { brandRules, images });
}
