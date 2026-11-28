import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_GROQ_MODEL,
  GROQ_BASE_URL,
  getEnvAiConfig,
  streamChatCompletion,
} from "../src/lib/ai/provider";

test("defaults to Groq API base URL and openai/gpt-oss-120b model", () => {
  const prevGroq = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "test_groq_key";

  const cfg = getEnvAiConfig();
  assert.equal(cfg.provider, "groq");
  assert.equal(cfg.baseUrl, GROQ_BASE_URL);
  assert.equal(cfg.model, DEFAULT_GROQ_MODEL);
  assert.equal(cfg.apiKey, "test_groq_key");

  if (prevGroq === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = prevGroq;
});

test("maps legacy gemini DB settings cleanly to Groq", () => {
  const prevGroq = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "test_groq_key";

  const cfg = getEnvAiConfig({
    provider: "gemini",
    model: "gemini-2.5-flash",
  });
  assert.equal(cfg.provider, "groq");
  assert.equal(cfg.model, "openai/gpt-oss-120b");

  if (prevGroq === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = prevGroq;
});

test("throws clear CONFIG_ERROR when GROQ_API_KEY is missing", async () => {
  await assert.rejects(
    () =>
      streamChatCompletion(
        [{ role: "user", content: "Hello" }],
        {
          provider: "groq",
          model: DEFAULT_GROQ_MODEL,
          baseUrl: GROQ_BASE_URL,
          apiKey: "",
        }
      ),
    (err: unknown) => {
      return (
        err instanceof Error &&
        err.message.includes("GROQ_API_KEY") &&
        (err as { status?: number }).status === 503
      );
    }
  );
});
