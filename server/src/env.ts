import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Side-effect-only module: loads the root .env (one level above this
// package). Must be the FIRST import in index.ts — ES module evaluation
// order guarantees this file's top-level code (and therefore
// process.env population) runs before any sibling import that reads
// process.env at module-load time (e.g. services/anthropic.ts's
// CLAUDE_MODEL constant).
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../../.env") });
