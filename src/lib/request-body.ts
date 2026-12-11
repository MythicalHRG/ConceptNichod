export type BoundedJsonResult =
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413; error: string };

export async function readBoundedJson(req: Request, maxBytes: number): Promise<BoundedJsonResult> {
  const contentLength = Number(req.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) return { ok: false, status: 413, error: "Request body is too large." };
  let rawText = "";
  if (req.body) {
    const reader = req.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return { ok: false, status: 413, error: "Request body is too large." };
      }
      chunks.push(value);
    }
    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) { merged.set(chunk, offset); offset += chunk.byteLength; }
    rawText = new TextDecoder().decode(merged);
  } else {
    rawText = await req.text();
    if (new TextEncoder().encode(rawText).byteLength > maxBytes) return { ok: false, status: 413, error: "Request body is too large." };
  }
  try { return { ok: true, data: JSON.parse(rawText) }; }
  catch { return { ok: false, status: 400, error: "Invalid JSON request body." }; }
}

export async function readBoundedJsonObject(req: Request, maxBytes: number): Promise<
  { ok: true; data: Record<string, unknown> } | { ok: false; status: 400 | 413; error: string }
> {
  const parsed = await readBoundedJson(req, maxBytes);
  if (!parsed.ok) return parsed;
  if (!parsed.data || typeof parsed.data !== "object" || Array.isArray(parsed.data)) return { ok: false, status: 400, error: "Invalid request payload." };
  return { ok: true, data: parsed.data as Record<string, unknown> };
}
