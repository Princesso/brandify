import { v2 as cloudinary } from "cloudinary";
import type { UploadedImage } from "../types.js";

let configured = false;

function ensureConfigured() {
  if (configured) return;

  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error(
      "Cloudinary credentials are missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file.",
    );
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

/** Uploads an in-memory image buffer (from multer) to Cloudinary. */
export async function uploadImageBuffer(
  buffer: Buffer,
  mimeType: string,
  folder = "brandify",
): Promise<UploadedImage> {
  ensureConfigured();

  const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "image",
  });

  return {
    publicId: result.public_id,
    url: result.secure_url,
    width: result.width,
    height: result.height,
    format: result.format,
  };
}

/**
 * Builds a real Cloudinary delivery URL from a public ID and a raw
 * transformation string (e.g. "c_fill,g_auto,w_400,h_400/f_auto/q_auto").
 *
 * We ask Claude for the transformation string only — never the full URL —
 * so the cloud name, signing, and domain always come from our own trusted
 * Cloudinary config rather than model output.
 */
export function buildDeliveryUrl(
  publicId: string,
  rawTransformation: string,
): string {
  ensureConfigured();
  return cloudinary.url(publicId, {
    secure: true,
    raw_transformation: rawTransformation,
  });
}

export { cloudinary };
