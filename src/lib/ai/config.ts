/**
 * Local AI configuration (Ollama / Gemini).
 * Read lazily from env so CLI scripts can load .env files before first use.
 */

export type AiProviderName = "ollama" | "gemini";

function cleanEnv(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function parseDimensions(value: string | undefined, fallback = 768): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(parsed, 3072);
}

export function getAiConfig() {
  const providerRaw = cleanEnv(process.env.AI_PROVIDER, "ollama").toLowerCase();
  const provider: AiProviderName = providerRaw === "gemini" ? "gemini" : "ollama";

  return {
    provider,
    ollamaBaseUrl: cleanEnv(
      process.env.OLLAMA_BASE_URL,
      "http://localhost:11434",
    ).replace(/\/+$/, ""),
    embedModel: cleanEnv(process.env.OLLAMA_EMBED_MODEL, "nomic-embed-text"),
    chatModel: cleanEnv(process.env.OLLAMA_CHAT_MODEL, "qwen2.5:1.5b"),

    geminiApiKey: process.env.GEMINI_API_KEY?.trim() ?? "",
    geminiBaseUrl: cleanEnv(
      process.env.GEMINI_BASE_URL,
      "https://generativelanguage.googleapis.com/v1beta",
    ).replace(/\/+$/, ""),
    geminiChatModel: cleanEnv(
      process.env.GEMINI_CHAT_MODEL,
      "gemini-flash-lite-latest",
    ),
    geminiEmbedModel: cleanEnv(
      process.env.GEMINI_EMBED_MODEL,
      "gemini-embedding-001",
    ),
    geminiEmbedDimensions: parseDimensions(
      process.env.GEMINI_EMBED_DIMENSIONS,
      768,
    ),

    requestTimeoutMs: 120_000,
  };
}

/** Model name of the active chat provider (for API responses / logs). */
export function getActiveChatModel(): string {
  const config = getAiConfig();
  return config.provider === "gemini"
    ? config.geminiChatModel
    : config.chatModel;
}

/** Model name of the active embedding provider (for stored records / logs). */
export function getActiveEmbedModel(): string {
  const config = getAiConfig();
  return config.provider === "gemini"
    ? config.geminiEmbedModel
    : config.embedModel;
}
