/** Shared error type for AI provider failures (Ollama or Gemini). */
export class AiProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiProviderError";
  }
}
