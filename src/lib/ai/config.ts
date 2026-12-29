/**
 * Local AI configuration (Ollama).
 * Read lazily from env so CLI scripts can load .env files before first use.
 */

function cleanEnv(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

export function getAiConfig() {
  return {
    ollamaBaseUrl: cleanEnv(
      process.env.OLLAMA_BASE_URL,
      "http://localhost:11434",
    ).replace(/\/+$/, ""),
    embedModel: cleanEnv(process.env.OLLAMA_EMBED_MODEL, "nomic-embed-text"),
    chatModel: cleanEnv(process.env.OLLAMA_CHAT_MODEL, "qwen2.5:1.5b"),
    requestTimeoutMs: 120_000,
  };
}
