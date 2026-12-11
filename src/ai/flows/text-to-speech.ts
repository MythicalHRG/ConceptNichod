import "server-only";

const SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech";
const MAX_TTS_CHARS = 2500;
const MAX_TTS_RESPONSE_BYTES = 2_500_000;

type SarvamTtsResponse = {
  audios?: unknown[];
};

export async function textToSpeech(text: string): Promise<{ media: string }> {
  const cleanText = typeof text === "string" ? text.trim() : "";
  if (!cleanText || cleanText.length > MAX_TTS_CHARS) {
    throw new Error("Speech text must contain between 1 and 2,500 characters.");
  }

  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Sarvam TTS is not configured. Add SARVAM_API_KEY to the server environment.");
  }

  const languageCode = /[\u0900-\u097f]/.test(cleanText) ? "hi-IN" : "en-IN";
  const response = await fetch(SARVAM_TTS_URL, {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: cleanText,
      model: "bulbul:v4-flash",
      speaker: languageCode === "hi-IN" ? "shruti_hi_edtech" : "aparna_en_edtech",
      language_code: languageCode,
      output_audio_codec: "mp3",
      pace: 1,
      temperature: 0.6,
    }),
    signal: AbortSignal.timeout(30_000),
    cache: "no-store",
  });

  if (!response.ok) {
    console.error("Sarvam TTS request failed:", response.status);
    throw new Error(
      response.status === 429
        ? "Speech service is busy. Please wait and try again."
        : response.status === 403
          ? "Speech service credentials are invalid or unavailable."
          : "Could not generate speech audio right now."
    );
  }

  const contentLength = Number(response.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_TTS_RESPONSE_BYTES) {
    throw new Error("Speech response exceeded allowed size limit.");
  }
  const rawText = await response.text();
  if (Buffer.byteLength(rawText, "utf8") > MAX_TTS_RESPONSE_BYTES) {
    throw new Error("Speech response exceeded allowed size limit.");
  }
  const payload = JSON.parse(rawText) as SarvamTtsResponse;
  const rawAudio = Array.isArray(payload.audios) ? payload.audios[0] : undefined;
  const audio = typeof rawAudio === "string" ? rawAudio.replace(/\s+/g, "") : undefined;
  if (typeof audio !== "string" || !audio || audio.length > MAX_TTS_RESPONSE_BYTES || !/^[A-Za-z0-9+/]+={0,2}$/.test(audio)) {
    throw new Error("Speech service returned an invalid audio response.");
  }

  return { media: `data:audio/mpeg;base64,${audio}` };
}
