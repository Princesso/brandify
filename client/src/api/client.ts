// Thin fetch wrapper. Every backend route responds with either the expected
// JSON shape or `{ error: string }` — this normalizes both into a thrown
// Error so hooks can just try/catch and show err.message directly.

async function parseResponse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      typeof body?.error === "string" ? body.error : `Request failed with status ${res.status}.`;
    throw new Error(message);
  }

  return body as T;
}

export async function postJson<T>(path: string, payload: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<T>(res);
}

export async function postForm<T>(path: string, formData: FormData): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: "POST",
    body: formData,
  });
  return parseResponse<T>(res);
}
