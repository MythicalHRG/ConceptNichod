import { SarvamAIClient } from "sarvamai";

const apiKey = process.env.SARVAM_API_KEY;
if (!apiKey) {
  console.error("Missing SARVAM_API_KEY. Add it to your local .env file.");
  process.exit(1);
}

const client = new SarvamAIClient({ apiSubscriptionKey: apiKey });

try {
  const response = await client.chat.completions({
    model: "sarvam-105b-conversations",
    messages: [{ role: "user", content: "Reply with: Sarvam API connection successful." }],
    max_tokens: 40,
  });

  console.log(response.choices?.[0]?.message?.content ?? "Sarvam returned an empty reply.");
} catch (error) {
  console.error("Sarvam API call failed:", error?.statusCode ?? error?.name ?? "Unknown error");
  process.exitCode = 1;
}
