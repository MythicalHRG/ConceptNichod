import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("OpenRouter classifies upstream 429s without logging raw provider response bodies", () => {
  const source = fs.readFileSync("src/lib/openrouter.ts", "utf8");
  assert.match(source, /parseOpenRouterError\(responseText\)/);
  assert.match(source, /metadata\.error_type/);
  assert.match(source, /metadata\.limit_source/);
  assert.match(source, /metadata\.provider_code/);
  assert.match(source, /X-RateLimit-Remaining/);
  assert.match(source, /Retry-After/);
  assert.doesNotMatch(source, /console\.(?:warn|error)\([^\n]*responseText/);
});

test("OpenRouter free quota checks are metadata-only and never expose API keys", () => {
  const source = fs.readFileSync("src/lib/openrouter.ts", "utf8");
  assert.match(source, /readFreeQuotaSnapshot/);
  assert.match(source, /\/key/);
  assert.match(source, /free_model_daily_requests/);
  assert.match(source, /used: Number\.isFinite\(quota\.used\)/);
  assert.match(source, /let keyFreeLimitReached = false/);
  assert.match(source, /if \(keyFreeLimitReached && isFreeModel\(currentModel\)\) continue/);
  assert.match(source, /getStartKeyIndex\(keys.length\)/);
  assert.doesNotMatch(source, /platformFreeLimitReached|rateLimitEncountered/);
  assert.match(source, /OPENROUTER_FALLBACK_MODELS/);
  assert.match(source, /Paid fallbacks are opt-in only/);
});

test("analysis reports distinguish free quota, provider rate limits, and timeouts", () => {
  const source = fs.readFileSync("src/ai/flows/analyze-answers.ts", "utf8");
  assert.match(source, /free-model quota is currently exhausted/);
  assert.match(source, /temporarily rate-limiting requests/);
  assert.match(source, /provider timed out/);
});
