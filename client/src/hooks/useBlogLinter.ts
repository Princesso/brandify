import { useCallback, useState } from "react";
import { lintBlog } from "../api/blogLinter";
import type { LintResult } from "../utils/types";

export function useBlogLinter() {
  const [content, setContent] = useState("");
  const [results, setResults] = useState<LintResult[] | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scan = useCallback(async () => {
    if (!content.trim()) return;
    setScanning(true);
    setError(null);
    try {
      const lintResults = await lintBlog(content);
      setResults(lintResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to scan the blog post.");
    } finally {
      setScanning(false);
    }
  }, [content]);

  const updateResult = useCallback((index: number, patch: Partial<LintResult>) => {
    setResults((prev) => {
      if (!prev) return prev;
      const next = [...prev];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  }, []);

  return { content, setContent, results, scanning, error, scan, updateResult };
}

export type UseBlogLinter = ReturnType<typeof useBlogLinter>;
