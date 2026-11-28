export type AiProviderType = "groq" | "openai";

export interface ChatMessageInput {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiConfig {
  provider: AiProviderType;
  model: string;
  baseUrl: string;
  apiKey: string;
  temperature?: number;
  maxTokens?: number;
}

export class AiProviderError extends Error {
  status: number;
  code: "AUTH_ERROR" | "RATE_LIMIT" | "TEMPORARY_FAILURE" | "CONFIG_ERROR" | "BAD_REQUEST";

  constructor(
    message: string,
    status: number,
    code: AiProviderError["code"]
  ) {
    super(message);
    this.name = "AiProviderError";
    this.status = status;
    this.code = code;
  }
}

export const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";

export function getEnvAiConfig(override?: {
  provider?: string | null;
  model?: string | null;
  temperature?: number;
  maxTokens?: number;
}): AiConfig {
  const envProvider = process.env.AI_PROVIDER?.toLowerCase();
  const useOpenAiDirect =
    (override?.provider === "openai" || envProvider === "openai") &&
    Boolean(process.env.OPENAI_API_KEY) &&
    !process.env.GROQ_API_KEY;

  // Map any legacy "gemini" DB setting seamlessly to Groq without schema changes
  const provider: AiProviderType = useOpenAiDirect ? "openai" : "groq";

  const rawModel = override?.model?.trim();
  const isLegacyGeminiModel = !rawModel || rawModel.toLowerCase().includes("gemini");
  const model =
    !isLegacyGeminiModel && rawModel
      ? rawModel
      : process.env.AI_MODEL || DEFAULT_GROQ_MODEL;

  const baseUrl =
    provider === "openai"
      ? (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "")
      : (process.env.GROQ_BASE_URL || GROQ_BASE_URL).replace(/\/$/, "");

  const apiKey =
    provider === "openai"
      ? process.env.OPENAI_API_KEY || ""
      : process.env.GROQ_API_KEY || "";

  return {
    provider,
    model,
    baseUrl,
    apiKey,
    temperature: override?.temperature ?? 0.2,
    maxTokens: override?.maxTokens ?? 1600,
  };
}

export function hasAiCredentials(provider?: AiProviderType | string): boolean {
  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    return true;
  }
  return Boolean(process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY);
}

function mapHttpError(status: number, providerName: string, bodyText: string): AiProviderError {
  if (status === 401 || status === 403) {
    return new AiProviderError(
      `${providerName} authentication failed. Please check your server API key configuration.`,
      401,
      "AUTH_ERROR"
    );
  }
  if (status === 429) {
    return new AiProviderError(
      `${providerName} rate limit reached. Please wait a moment and try again.`,
      429,
      "RATE_LIMIT"
    );
  }
  if (status >= 500) {
    return new AiProviderError(
      `${providerName} is experiencing a temporary service outage (${status}). Please try again shortly.`,
      503,
      "TEMPORARY_FAILURE"
    );
  }
  return new AiProviderError(
    `${providerName} request failed (${status}): ${bodyText.slice(0, 200)}`,
    status,
    "BAD_REQUEST"
  );
}

/**
 * Generates a 768-dimension embedding vector for semantic retrieval when OPENAI_API_KEY is configured.
 * Groq is chat/inference-only, so when only GROQ_API_KEY is set, this returns null
 * and RAG cleanly falls back to keyword/full-text ranking over chatbot_knowledge.
 */
export async function generateEmbedding(
  text: string
): Promise<number[] | null> {
  const cleanText = text.trim().slice(0, 8000);
  if (!cleanText || !process.env.OPENAI_API_KEY) return null;

  try {
    const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const model = process.env.AI_EMBEDDING_MODEL || "text-embedding-3-small";
    const res = await fetch(`${baseUrl}/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        input: cleanText,
        dimensions: 768,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const values = data?.data?.[0]?.embedding;
    return Array.isArray(values) && values.length === 768 ? values : null;
  } catch (err) {
    console.error("Embedding generation error:", err);
    return null;
  }
}

/**
 * Streams a chat completion from Groq (or OpenAI-compatible endpoint) as UTF-8 text chunks.
 */
export async function streamChatCompletion(
  messages: ChatMessageInput[],
  config: AiConfig
): Promise<ReadableStream<Uint8Array>> {
  if (!config.apiKey) {
    throw new AiProviderError(
      "GROQ_API_KEY is not configured on the server.",
      503,
      "CONFIG_ERROR"
    );
  }

  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: config.temperature ?? 0.2,
        max_tokens: config.maxTokens ?? 1600,
        stream: true,
      }),
    });
  } catch (err) {
    throw new AiProviderError(
      `Temporary network error connecting to ${config.provider.toUpperCase()} API: ${
        err instanceof Error ? err.message : "Unknown error"
      }`,
      503,
      "TEMPORARY_FAILURE"
    );
  }

  if (!response.ok || !response.body) {
    const errText = await response.text().catch(() => "");
    throw mapHttpError(response.status, config.provider.toUpperCase(), errText);
  }

  const encoder = new TextEncoder();
  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  return new ReadableStream({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === "[DONE]") continue;
            try {
              const json = JSON.parse(payload);
              const delta = json?.choices?.[0]?.delta?.content;
              if (typeof delta === "string" && delta.length > 0) {
                controller.enqueue(encoder.encode(delta));
              }
            } catch {
              // Ignore partial JSON lines
            }
          }
        }
      } finally {
        controller.close();
      }
    },
  });
}

/**
 * Non-streaming completion returning text (used for JD parsing & explanation).
 */
export async function generateCompletion(
  messages: ChatMessageInput[],
  config: AiConfig
): Promise<string> {
  if (!config.apiKey) {
    throw new AiProviderError(
      "GROQ_API_KEY is not configured on the server.",
      503,
      "CONFIG_ERROR"
    );
  }

  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: config.temperature ?? 0.1,
        max_tokens: config.maxTokens ?? 1800,
      }),
    });
  } catch (err) {
    throw new AiProviderError(
      `Temporary network error connecting to ${config.provider.toUpperCase()} API: ${
        err instanceof Error ? err.message : "Unknown error"
      }`,
      503,
      "TEMPORARY_FAILURE"
    );
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw mapHttpError(response.status, config.provider.toUpperCase(), errText);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content ?? "";
}
