import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("Sarvam TTS is called only from the server with a secret environment key", () => {
  const flow = fs.readFileSync("src/ai/flows/text-to-speech.ts", "utf8");
  assert.match(flow, /import "server-only"/);
  assert.match(flow, /process\.env\.SARVAM_API_KEY/);
  assert.match(flow, /api-subscription-key/);
  assert.match(flow, /https:\/\/api\.sarvam\.ai\/text-to-speech/);
  assert.match(flow, /model: "bulbul:v4-flash"/);
  assert.match(flow, /shruti_hi_edtech/);
  assert.match(flow, /aparna_en_edtech/);
  assert.match(flow, /output_audio_codec: "mp3"/);
  assert.doesNotMatch(flow, /NEXT_PUBLIC_SARVAM|console\.(?:log|info)\([^\n]*apiKey/);
});

test("Sarvam TTS validates provider input and handles missing credentials and upstream failures", () => {
  const flow = fs.readFileSync("src/ai/flows/text-to-speech.ts", "utf8");
  assert.match(flow, /MAX_TTS_CHARS = 2500/);
  assert.match(flow, /if \(!apiKey\)/);
  assert.match(flow, /AbortSignal\.timeout\(30_000\)/);
  assert.match(flow, /response\.status === 429/);
  assert.match(flow, /typeof audio !== "string"/);
  const actions = fs.readFileSync("src/app/actions.ts", "utf8");
  assert.match(actions, /text-to-speech:\$\{sessionUuid\}/);
  assert.match(actions, /cleanText\.length > 2500/);
});

test("summary reader uses generated Sarvam audio instead of browser-native robotic speech", () => {
  const reader = fs.readFileSync("src/components/topic/summary-display.tsx", "utf8");
  assert.match(reader, /generateAudioAction\(chunk\)/);
  assert.match(reader, /new Audio\(media\)/);
  assert.match(reader, /splitSpeechText\(textToRead\)/);
  assert.match(reader, /const sentences = text\.match/);
  assert.match(reader, /playbackRunRef/);
  assert.match(reader, /audio\.onpause/);
  assert.doesNotMatch(reader, /speechSynthesis|SpeechSynthesisUtterance/);
});
