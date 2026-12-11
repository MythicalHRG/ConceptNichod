/**
 * OpenRouter AI Client
 * Uses the free OpenAI-compatible API from openrouter.ai
 * Supports multi-key rotation and automatic retry across pool of keys.
 * Default free model: openrouter/free (dynamically routes to best active free model)
 */

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
export const DEFAULT_MODEL = "openrouter/free";
const MAX_OPENROUTER_RESPONSE_BYTES = 500_000;
const MAX_OPENROUTER_INPUT_CHARS = 80_000;
const MAX_OPENROUTER_REQUEST_ATTEMPTS = 30;

export interface OpenRouterMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

let currentKeyIndex = -1;

function getStartKeyIndex(totalKeys: number): number {
  if (totalKeys <= 1) return 0;
  if (currentKeyIndex < 0) currentKeyIndex = Math.floor(Math.random() * totalKeys);
  return currentKeyIndex % totalKeys;
}

/**
 * Returns all configured OpenRouter API keys from environment variables.
 */
function getOpenRouterKeys(): string[] {
  const keys: string[] = [];

  // Comma-separated list if provided
  if (process.env.OPENROUTER_API_KEYS) {
    keys.push(
      ...process.env.OPENROUTER_API_KEYS.split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    );
  }

  // Individual numbered keys (1 to 10)
  for (let i = 1; i <= 10; i++) {
    const k = process.env[`OPENROUTER_API_KEY_${i}`];
    if (k && k.trim()) keys.push(k.trim());
  }

  // Base singular key
  if (process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim()) {
    keys.push(process.env.OPENROUTER_API_KEY.trim());
  }

  // Deduplicate
  return Array.from(new Set(keys));
}

type OpenRouterErrorMetadata = { error_type?: unknown; limit_source?: unknown; provider_code?: unknown };

function parseOpenRouterError(responseText: string): { message?: string; metadata?: OpenRouterErrorMetadata } {
  try {
    const parsed = JSON.parse(responseText);
    const error = parsed?.error;
    return {
      message: typeof error?.message === "string" ? error.message.slice(0, 300) : undefined,
      metadata: error?.metadata && typeof error.metadata === "object" ? error.metadata : undefined,
    };
  } catch {
    return {};
  }
}

function isFreeModel(model: string): boolean {
  return model === "openrouter/free" || model.endsWith(":free");
}

async function readFreeQuotaSnapshot(apiKey: string): Promise<{ used?: number; limit?: number; remaining?: number } | null> {
  try {
    const response = await fetch(`${OPENROUTER_BASE_URL}/key`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const quota = payload?.data?.free_model_daily_requests;
    if (!quota || typeof quota !== "object") return null;
    return {
      used: Number.isFinite(quota.used) ? quota.used : undefined,
      limit: Number.isFinite(quota.limit) ? quota.limit : undefined,
      remaining: Number.isFinite(quota.remaining) ? quota.remaining : undefined,
    };
  } catch {
    return null;
  }
}

function extractMessageContent(rawContent: unknown): string {
  if (typeof rawContent === "string") {
    return rawContent.trim();
  }
  if (Array.isArray(rawContent)) {
    return rawContent
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && typeof (part as { text?: unknown }).text === "string") {
          return (part as { text: string }).text;
        }
        return "";
      })
      .join("")
      .trim();
  }
  return "";
}

export async function callOpenRouter(
  messages: OpenRouterMessage[],
  model: string = DEFAULT_MODEL,
  jsonMode: boolean = false,
  validateJson?: (value: unknown) => boolean,
  maxOutputTokens: number = jsonMode ? 3072 : 2048
): Promise<string> {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("At least one message is required to call OpenRouter.");
  }

  const inputChars = messages.reduce((total, message) => total + (typeof message?.content === "string" ? message.content.length : 0), 0);
  if (inputChars > MAX_OPENROUTER_INPUT_CHARS) {
    throw new Error("OpenRouter input exceeded the configured character budget.");
  }
  if (!Number.isSafeInteger(maxOutputTokens) || maxOutputTokens < 1 || maxOutputTokens > 8192) {
    throw new Error("OpenRouter output token budget must be between 1 and 8192.");
  }

  const keys = getOpenRouterKeys();
  if (keys.length === 0) {
    throw new Error(
      "No OpenRouter API key found. Please set OPENROUTER_API_KEY or OPENROUTER_API_KEY_1 in your environment variables."
    );
  }

  const preferredModel = typeof model === "string" ? model.trim() : "";
  // Paid fallbacks are opt-in only. This prevents a free-tier outage from silently
  // creating billable requests without an explicit server-side configuration.
  const configuredFallbacks = (process.env.OPENROUTER_FALLBACK_MODELS || "")
    .split(",").map((value) => value.trim()).filter(Boolean).slice(0, 3);
  const candidateModels = [preferredModel, ...configuredFallbacks, "openrouter/free", "google/gemma-4-26b-a4b-it:free"]
    .filter((value): value is string => Boolean(value))
    .filter((value, index, values) => values.indexOf(value) === index);

  let lastError: Error | null = null;
  let quotaSnapshotChecked = false;
  const startIndex = getStartKeyIndex(keys.length);
  const deadline = Date.now() + 60_000;
  let requestAttempts = 0;

  for (let attempt = 0; attempt < keys.length && requestAttempts < MAX_OPENROUTER_REQUEST_ATTEMPTS; attempt++) {
    if (Date.now() >= deadline) break;
    const keyIdx = (startIndex + attempt) % keys.length;
    const apiKey = keys[keyIdx];
    let keyFreeLimitReached = false;

    for (const currentModel of candidateModels) {
      if (keyFreeLimitReached && isFreeModel(currentModel)) continue;
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0 || requestAttempts >= MAX_OPENROUTER_REQUEST_ATTEMPTS) break;
      try {
        requestAttempts += 1;
        const body: Record<string, unknown> = {
          model: currentModel,
          messages,
          max_tokens: maxOutputTokens,
        };

        if (jsonMode) {
          body.response_format = { type: "json_object" };
        }

        const res = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://conceptnichod.vercel.app",
            "X-Title": "ConceptNichod",
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(Math.min(20_000, remainingMs)),
        });

        if (!res.ok) {
          const responseText = await res.text().catch(() => "");
          const upstream = parseOpenRouterError(responseText);
          const metadata = upstream.metadata || {};
          const errorType = typeof metadata.error_type === "string" ? metadata.error_type : "unknown";
          const limitSource = typeof metadata.limit_source === "string" ? metadata.limit_source : "unknown";
          const providerCode = typeof metadata.provider_code === "string" || typeof metadata.provider_code === "number"
            ? String(metadata.provider_code).slice(0, 40) : undefined;
          const remainingHeader = res.headers.get("X-RateLimit-Remaining");
          const retryAfter = res.headers.get("Retry-After");
          const platformFreeLimit = res.status === 429 && isFreeModel(currentModel) &&
            (/free/i.test(limitSource) || (remainingHeader !== null && Number(remainingHeader) <= 0) || !providerCode);

          console.warn("OpenRouter upstream request rejected", {
            status: res.status, model: currentModel, keyIndex: keyIdx + 1,
            errorType, limitSource, providerCode,
            rateLimitRemaining: remainingHeader ?? undefined,
            retryAfter: retryAfter ?? undefined,
          });

          if (platformFreeLimit) {
            keyFreeLimitReached = true;
            lastError = new Error(
              `OpenRouter free-model quota/rate limit reached (${limitSource}). Failed free requests may count toward the daily quota. Configure an explicitly approved paid fallback or wait for the quota reset.`
            );
            if (!quotaSnapshotChecked) {
              quotaSnapshotChecked = true;
              const quota = await readFreeQuotaSnapshot(apiKey);
              if (quota) console.warn("OpenRouter free-model quota snapshot", quota);
            }
            continue; // Skip remaining free models; only an explicitly configured paid fallback may proceed.
          }

          if (res.status === 429) {
            lastError = new Error(
              providerCode
                ? `OpenRouter provider rate-limited model ${currentModel} (provider code ${providerCode}).`
                : "OpenRouter rate-limited this request (HTTP 429); upstream limit details were unavailable."
            );
            continue; // Try the next configured model, not another key for the same model.
          }
          if (res.status === 401 || res.status === 402 || res.status === 403) {
            lastError = new Error(`OpenRouter authentication or credit check failed (HTTP ${res.status}).`);
            break; // Key-level failure: move directly to the next API key.
          }
          if (res.status === 413 || res.status === 422) {
            throw new Error("OpenRouter rejected the request payload or output budget.");
          }
          lastError = new Error(`OpenRouter request failed with status ${res.status}.`);
          if (res.status === 408 || res.status === 409 || res.status === 425 || res.status >= 500 || res.status === 400 || res.status === 404) continue;
          throw lastError;
        }

        const contentLength = Number(res.headers.get("content-length") || 0);
        if (Number.isFinite(contentLength) && contentLength > MAX_OPENROUTER_RESPONSE_BYTES) {
          lastError = new Error("OpenRouter response exceeded the safety size limit.");
          continue;
        }

        const rawText = await res.text();
        if (rawText.length > MAX_OPENROUTER_RESPONSE_BYTES) {
          lastError = new Error("OpenRouter response exceeded the safety size limit.");
          continue;
        }

        const data = JSON.parse(rawText);
        if (data?.error) {
          console.warn(`OpenRouter returned an upstream error for model ${currentModel}.`);
          lastError = new Error(`OpenRouter model ${currentModel} returned an upstream error.`);
          continue;
        }

        const content = extractMessageContent(data?.choices?.[0]?.message?.content);
        if (!content) {
          lastError = new Error("OpenRouter returned an empty response.");
          continue;
        }

        // In structured-output mode, a successful HTTP response is not
        // enough: malformed model JSON must fall through to the next model/key.
        if (jsonMode) {
          let parsedJson: unknown;
          try {
            parsedJson = parseJsonResponse<unknown>(content);
          } catch {
            lastError = new Error(`OpenRouter model ${currentModel} returned malformed JSON.`);
            console.warn(lastError.message);
            continue;
          }
          if (validateJson && !validateJson(parsedJson)) {
            lastError = new Error(`OpenRouter model ${currentModel} returned JSON that did not match the required report schema.`);
            console.warn(lastError.message);
            continue;
          }
        }

        // Success!
        currentKeyIndex = (keyIdx + 1) % keys.length;
        return content;
      } catch (err: any) {
        lastError = err instanceof Error ? err : new Error("OpenRouter request failed.");
        console.warn(`OpenRouter attempt failed: keyIndex=${keyIdx + 1}, model=${currentModel}, errorType=${lastError.name}`);
      }
    }
  }

  throw lastError || new Error("All configured OpenRouter API keys and models failed.");
}

function stripTrailingCommasOutsideStrings(jsonText: string): string {
  let output = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < jsonText.length; i++) {
    const ch = jsonText[i];
    if (inString) {
      output += ch;
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      output += ch;
      continue;
    }
    if (ch === ",") {
      let next = i + 1;
      while (next < jsonText.length && /\s/.test(jsonText[next])) next++;
      if (jsonText[next] === "}" || jsonText[next] === "]") continue;
    }
    output += ch;
  }
  return output;
}

function tryParseCandidateJson<T>(candidate: string): { ok: true; value: T } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(candidate) as T };
  } catch {
    try {
      const sanitized = stripTrailingCommasOutsideStrings(candidate)
        .replace(/[\u0000-\u001F\u007F-\u009F]/g, (c) => (c === "\n" || c === "\r" || c === "\t" ? c : ""));
      return { ok: true, value: JSON.parse(sanitized) as T };
    } catch {
      return { ok: false };
    }
  }
}

/**
 * Parse JSON from OpenRouter response — robustly handles markdown fences,
 * conversational preambles ("Here is the JSON:"), postscripts, and formatting quirks.
 */
export function parseJsonResponse<T>(raw: string): T {
  if (!raw || typeof raw !== "string") {
    throw new Error("Invalid response received from AI model: empty or non-string output.");
  }
  if (raw.length > 100_000) {
    throw new Error("AI response exceeded the 100,000-character safety limit.");
  }

  // Models sometimes emit LaTeX commands with a single backslash inside a
  // JSON string (including compound commands like \textemptyset or \neq that
  // collide with JSON escapes \t, \n, \f, \r, \b). Escape known commands before
  // JSON.parse; leave already escaped JSON backslashes and standard escapes untouched.
  const text = raw.trim().replace(
    /(?<!\\)\\(text[a-zA-Z]*|frac|forall|theta|tau|tan|times|to|top|triangle|beta|bar|begin|binom|big[a-zA-Z]*|right[a-zA-Z]*|rho|left[a-zA-Z]*|nabla|neq|notin|nu|sqrt|sum|int|cdot|alpha|gamma|delta|lambda|mu|pi|sigma|omega|phi|varphi|varepsilon|emptyset|varnothing|mathrm|mathbf|overline|underline|end|operatorname|infty|partial|approx|leq|geq|mathbb|mathcal)\b/g,
    "\\\\$1"
  );

  // 1. Direct parse attempt if clean JSON
  const direct = tryParseCandidateJson<T>(text);
  if (direct.ok) return direct.value;

  // 2. Extract from outer markdown code fences (greedy first to preserve inner code blocks)
  const greedyFenceMatch = text.match(/```(?:json)?\s*([\s\S]*)\s*```/i);
  if (greedyFenceMatch && greedyFenceMatch[1]) {
    const parsedFence = tryParseCandidateJson<T>(greedyFenceMatch[1].trim());
    if (parsedFence.ok) return parsedFence.value;
  }

  const nonGreedyFenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (nonGreedyFenceMatch && nonGreedyFenceMatch[1]) {
    const parsedFence = tryParseCandidateJson<T>(nonGreedyFenceMatch[1].trim());
    if (parsedFence.ok) return parsedFence.value;
  }

  // 3. Extract the widest valid JSON structure (object or array) from intact text
  const firstBrace = text.indexOf("{");
  const firstBracket = text.indexOf("[");
  let startIdx = -1;
  let endIdx = -1;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    endIdx = text.lastIndexOf("}");
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    endIdx = text.lastIndexOf("]");
  }

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const candidate = text.substring(startIdx, endIdx + 1).trim();
    const parsedWide = tryParseCandidateJson<T>(candidate);
    if (parsedWide.ok) return parsedWide.value;
  }

  console.warn("Failed to parse structured JSON response from AI model.");
  throw new Error("Failed to parse structured JSON response from AI model.");
}
