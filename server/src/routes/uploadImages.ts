import { Router } from "express";
import multer from "multer";
import { uploadImageBuffer } from "../services/cloudinary.js";

export const uploadImagesRouter = Router();

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}. Use JPG, PNG, or WEBP.`));
    }
  },
});

uploadImagesRouter.post("/", upload.array("images", 10), async (req, res) => {
  try {
    const files = req.files as Express.Multer.File[] | undefined;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No images were uploaded." });
    }

    const images = await Promise.all(
      files.map((file) => uploadImageBuffer(file.buffer, file.mimetype)),
    );

    res.json({ images });
  } catch (error) {
    console.error("[upload-images]", error);
    res.status(500).json({
      error:
        error instanceof Error
          ? `Cloudinary upload failed — ${error.message}`
          : "Cloudinary upload failed — check your API credentials.",
    });
  }
});
