import "./env.js"; // must be the first import — see env.ts for why

import express from "express";
import cors from "cors";

import { brandRulesRouter } from "./routes/brandRules.js";
import { uploadImagesRouter } from "./routes/uploadImages.js";
import { generateAssetsRouter } from "./routes/generateAssets.js";
import { lintBlogRouter } from "./routes/lintBlog.js";
import { chatRouter } from "./routes/chat.js";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({ origin: FRONTEND_URL }));
// Style guide PDFs and multi-image payloads are base64-encoded JSON — bump the
// default 100kb limit.
app.use(express.json({ limit: "20mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/extract-brand-rules", brandRulesRouter);
app.use("/api/upload-images", uploadImagesRouter);
app.use("/api/generate-assets", generateAssetsRouter);
app.use("/api/lint-blog", lintBlogRouter);
app.use("/api/chat", chatRouter);

// Centralized fallback so unexpected errors (e.g. multer file-size limits)
// still return the { error } shape the frontend expects instead of an HTML
// stack trace.
app.use(
  (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("[unhandled]", err);
    res.status(500).json({
      error: err instanceof Error ? err.message : "Unexpected server error.",
    });
  },
);

app.listen(PORT, () => {
  console.log(`Brandify backend listening on http://localhost:${PORT}`);
});
