import { getAiConfig } from "@/lib/ai/config";
import { AiProviderError } from "@/lib/ai/errors";

/**
 * AI provider facade.
 *
 * The default/local provider is Ollama; when AI_PROVIDER=gemini, the same
 * exported functions dispatch to the Gemini provider (see gemini.ts) so the
 * RAG pipeline, scripts and widget stay provider-agnostic.
 */

export class OllamaError extends AiProviderError {
  constructor(message: string) {
    super(message);
    this.name = "OllamaError";
  }
}

interface OllamaEmbedResponse {
  model?: string;
  embeddings?: number[][];
  embedding?: number[];
}

async function ollamaRequest(
  path: string,
  body: unknown,
): Promise<{ response: Response; data: unknown }> {
  const { ollamaBaseUrl, requestTimeoutMs } = getAiConfig();
  const url = `${ollamaBaseUrl}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(requestTimeoutMs),
      cache: "no-store",
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new OllamaError(
      `Could not reach Ollama at ${ollamaBaseUrl}. Make sure Ollama is running (${detail}).`,
    );
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new OllamaError(
      `Ollama request to ${path} failed (${response.status}): ${errorText.slice(0, 300)}`,
    );
  }

  const data = await response.json().catch(() => null);
  return { response, data };
}

function validateVector(vector: unknown, index: number): number[] {
  if (!Array.isArray(vector) || vector.length === 0) {
    throw new OllamaError(`Embedding ${index} is missing or empty.`);
  }
  if (!vector.every((value) => typeof value === "number" && Number.isFinite(value))) {
    throw new OllamaError(`Embedding ${index} contains non-numeric values.`);
  }
  return vector as number[];
}

/**
 * Embeds one or more texts using the configured Ollama embedding model.
 * Returns one vector per input, in the same order.
 */
export async function embedTexts(inputs: string[]): Promise<number[][]> {
  if (inputs.length === 0) return [];

  if (getAiConfig().provider === "gemini") {
    const { geminiEmbedTexts } = await import("@/lib/ai/gemini");
    return geminiEmbedTexts(inputs);
  }

  const { embedModel } = getAiConfig();
  const payloadInput = inputs.length === 1 ? inputs[0] : inputs;

  const { data } = await ollamaRequest("/api/embed", {
    model: embedModel,
    input: payloadInput,
  });

  const parsed = data as OllamaEmbedResponse;
  const rawVectors = parsed?.embeddings ?? (parsed?.embedding ? [parsed.embedding] : undefined);

  if (!Array.isArray(rawVectors) || rawVectors.length !== inputs.length) {
    throw new OllamaError(
      `Ollama returned ${rawVectors?.length ?? 0} embedding(s) for ${inputs.length} input(s).`,
    );
  }

  return rawVectors.map((vector, index) => validateVector(vector, index));
}

/** Convenience wrapper for a single text. */
export async function embedText(text: string): Promise<number[]> {
  const [vector] = await embedTexts([text]);
  return vector;
}

export interface OllamaChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface OllamaChatResponse {
  message?: { role?: string; content?: string };
  response?: string;
}

export interface ChatCompleteOptions {
  temperature?: number;
  numCtx?: number;
}

/**
 * Non-streaming chat completion using Ollama's /api/chat endpoint.
 * Low temperature by default because RAG answers must stay grounded.
 */
export async function chatComplete(
  messages: OllamaChatMessage[],
  options: ChatCompleteOptions = {},
): Promise<string> {
  if (getAiConfig().provider === "gemini") {
    const { geminiChatComplete } = await import("@/lib/ai/gemini");
    return geminiChatComplete(messages, options);
  }

  const { chatModel } = getAiConfig();
  const { temperature = 0.2, numCtx = 4096 } = options;

  const { data } = await ollamaRequest("/api/chat", {
    model: chatModel,
    messages,
    stream: false,
    options: {
      temperature,
      num_ctx: numCtx,
    },
  });

  const parsed = data as OllamaChatResponse;
  const content = (parsed?.message?.content ?? parsed?.response ?? "").trim();

  if (!content) {
    throw new OllamaError("Ollama returned an empty chat response.");
  }

  return content;
}

interface OllamaChatStreamLine {
  message?: { role?: string; content?: string };
  response?: string;
  done?: boolean;
  error?: string;
}

export interface ChatStreamOptions extends ChatCompleteOptions {
  signal?: AbortSignal;
}

/**
 * Streaming chat completion. Yields text tokens as they arrive from Ollama's
 * /api/chat endpoint (NDJSON lines with stream: true).
 */
export async function* chatStream(
  messages: OllamaChatMessage[],
  options: ChatStreamOptions = {},
): AsyncGenerator<string> {
  if (getAiConfig().provider === "gemini") {
    const { geminiChatStream } = await import("@/lib/ai/gemini");
    yield* geminiChatStream(messages, options);
    return;
  }

  const { ollamaBaseUrl, chatModel, requestTimeoutMs } = getAiConfig();
  const { temperature = 0.2, numCtx = 4096, signal } = options;

  const timeoutSignal = AbortSignal.timeout(requestTimeoutMs);
  const combinedSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  let response: Response;
  try {
    response = await fetch(`${ollamaBaseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: chatModel,
        messages,
        stream: true,
        options: {
          temperature,
          num_ctx: numCtx,
        },
      }),
      signal: combinedSignal,
      cache: "no-store",
    });
  } catch (error) {
    if (signal?.aborted) return;
    const detail = error instanceof Error ? error.message : String(error);
    throw new OllamaError(
      `Could not reach Ollama at ${ollamaBaseUrl}. Make sure Ollama is running (${detail}).`,
    );
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new OllamaError(
      `Ollama streaming request failed (${response.status}): ${errorText.slice(0, 300)}`,
    );
  }

  if (!response.body) {
    throw new OllamaError("Ollama returned an empty stream.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const parseLine = (rawLine: string): string | null => {
    const line = rawLine.trim();
    if (!line) return null;
    let parsed: OllamaChatStreamLine;
    try {
      parsed = JSON.parse(line) as OllamaChatStreamLine;
    } catch {
      return null;
    }
    if (parsed.error) {
      throw new OllamaError(`Ollama stream error: ${parsed.error}`);
    }
    return parsed.message?.content ?? parsed.response ?? null;
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      let newlineIndex = buffer.indexOf("\n");
      while (newlineIndex !== -1) {
        const line = buffer.slice(0, newlineIndex);
        buffer = buffer.slice(newlineIndex + 1);
        const token = parseLine(line);
        if (token) yield token;
        newlineIndex = buffer.indexOf("\n");
      }
    }

    buffer += decoder.decode();
    for (const line of buffer.split("\n")) {
      const token = parseLine(line);
      if (token) yield token;
    }
  } catch (error) {
    if (signal?.aborted) return;
    throw error;
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // ignore reader cleanup errors
    }
  }
}
