import { getAiConfig } from "@/lib/ai/config";
import { AiProviderError } from "@/lib/ai/errors";
import type {
  ChatCompleteOptions,
  ChatStreamOptions,
  OllamaChatMessage,
} from "@/lib/ai/ollama";

/**
 * Google Gemini API provider (Google AI Studio key, free tier).
 *
 * Used when AI_PROVIDER=gemini. Keeps the same embed/chat interface as the
 * Ollama client so the RAG pipeline, scripts and widget need no changes.
 */

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiCandidate {
  content?: { role?: string; parts?: GeminiPart[] };
  finishReason?: string;
}

interface GeminiApiResponse {
  candidates?: GeminiCandidate[];
  promptFeedback?: { blockReason?: string };
  embeddings?: Array<{ values?: number[] }>;
  error?: { code?: number; message?: string; status?: string };
}

function requireApiKey(): string {
  const { geminiApiKey } = getAiConfig();
  if (!geminiApiKey) {
    throw new AiProviderError(
      "GEMINI_API_KEY is not configured. Add it to your environment variables.",
    );
  }
  return geminiApiKey;
}

function modelName(model: string): string {
  return model.replace(/^models\//, "");
}

function buildUrl(path: string): string {
  const { geminiBaseUrl } = getAiConfig();
  const key = requireApiKey();
  const separator = path.includes("?") ? "&" : "?";
  return `${geminiBaseUrl}/${path}${separator}key=${encodeURIComponent(key)}`;
}

function combinedSignal(signal?: AbortSignal): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(getAiConfig().requestTimeoutMs);
  return signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
}

async function postJson(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<GeminiApiResponse> {
  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: combinedSignal(signal),
      cache: "no-store",
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    const detail = error instanceof Error ? error.message : String(error);
    throw new AiProviderError(`Could not reach the Gemini API (${detail}).`);
  }

  const rawText = await response.text().catch(() => "");
  let data: GeminiApiResponse = {};
  try {
    data = rawText ? (JSON.parse(rawText) as GeminiApiResponse) : {};
  } catch {
    // non-JSON error body
  }

  if (!response.ok) {
    const message =
      data.error?.message || rawText.slice(0, 300) || "Unknown Gemini API error";
    throw new AiProviderError(
      `Gemini request failed (${response.status}): ${message}`,
    );
  }

  return data;
}

function buildContents(messages: OllamaChatMessage[]) {
  const systemParts: string[] = [];
  const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

  for (const message of messages) {
    if (message.role === "system") {
      systemParts.push(message.content);
    } else {
      contents.push({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: message.content }],
      });
    }
  }

  return {
    systemInstruction: systemParts.length
      ? { parts: [{ text: systemParts.join("\n\n") }] }
      : undefined,
    contents,
  };
}

function extractText(response: GeminiApiResponse): string {
  const candidate = response.candidates?.[0];

  if (!candidate) {
    const reason = response.promptFeedback?.blockReason || "empty response";
    throw new AiProviderError(`Gemini returned no answer (${reason}).`);
  }

  const parts = candidate.content?.parts ?? [];
  const text = parts
    .filter((part) => !part.thought && typeof part.text === "string")
    .map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    const reason = candidate.finishReason || response.promptFeedback?.blockReason || "empty response";
    throw new AiProviderError(`Gemini returned no answer (${reason}).`);
  }

  return text;
}

/** Embed texts with Gemini, returning vectors in the configured dimensions. */
export async function geminiEmbedTexts(inputs: string[]): Promise<number[][]> {
  if (inputs.length === 0) return [];

  const config = getAiConfig();
  const model = modelName(config.geminiEmbedModel);
  const dimensions = config.geminiEmbedDimensions;
  const results: number[][] = [];
  const batchSize = 100;

  for (let start = 0; start < inputs.length; start += batchSize) {
    const batch = inputs.slice(start, start + batchSize);
    const payload = {
      requests: batch.map((text) => ({
        model: `models/${model}`,
        content: { parts: [{ text }] },
        outputDimensionality: dimensions,
      })),
    };

    const data = await postJson(
      `models/${model}:batchEmbedContents`,
      payload,
    );

    const embeddings = data.embeddings;
    if (!Array.isArray(embeddings) || embeddings.length !== batch.length) {
      throw new AiProviderError(
        `Gemini returned ${embeddings?.length ?? 0} embedding(s) for ${batch.length} input(s).`,
      );
    }

    for (const item of embeddings) {
      const values = item?.values;
      if (!Array.isArray(values) || values.length !== dimensions) {
        throw new AiProviderError(
          `Gemini returned an embedding with ${values?.length ?? 0} dimensions; expected ${dimensions}.`,
        );
      }
      if (
        !values.every(
          (value) => typeof value === "number" && Number.isFinite(value),
        )
      ) {
        throw new AiProviderError("Gemini returned non-numeric embedding values.");
      }
      results.push(values);
    }
  }

  return results;
}

/** Non-streaming chat completion with Gemini. */
export async function geminiChatComplete(
  messages: OllamaChatMessage[],
  options: ChatCompleteOptions = {},
): Promise<string> {
  const config = getAiConfig();
  const model = modelName(config.geminiChatModel);
  const { temperature = 0.1 } = options;

  const data = await postJson(`models/${model}:generateContent`, {
    ...buildContents(messages),
    generationConfig: { temperature },
  });

  return extractText(data);
}

/** Streaming chat completion with Gemini (SSE converted to token yields). */
export async function* geminiChatStream(
  messages: OllamaChatMessage[],
  options: ChatStreamOptions = {},
): AsyncGenerator<string> {
  const config = getAiConfig();
  const model = modelName(config.geminiChatModel);
  const { temperature = 0.1, signal } = options;

  let response: Response;
  try {
    response = await fetch(
      buildUrl(`models/${model}:streamGenerateContent?alt=sse`),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...buildContents(messages),
          generationConfig: { temperature },
        }),
        signal: combinedSignal(signal),
        cache: "no-store",
      },
    );
  } catch (error) {
    if (signal?.aborted) return;
    const detail = error instanceof Error ? error.message : String(error);
    throw new AiProviderError(`Could not reach the Gemini API (${detail}).`);
  }

  if (!response.ok) {
    const rawText = await response.text().catch(() => "");
    let message = rawText.slice(0, 300);
    try {
      const parsed = JSON.parse(rawText) as GeminiApiResponse;
      if (parsed.error?.message) message = parsed.error.message;
    } catch {
      // ignore
    }
    throw new AiProviderError(
      `Gemini streaming request failed (${response.status}): ${message}`,
    );
  }

  if (!response.body) {
    throw new AiProviderError("Gemini returned an empty stream.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const parseSseLine = (rawLine: string): string | null => {
    const line = rawLine.replace(/\r$/, "").trim();
    if (!line.startsWith("data:")) return null;
    const payloadText = line.slice("data:".length).trim();
    if (!payloadText || payloadText === "[DONE]") return null;

    let parsed: GeminiApiResponse;
    try {
      parsed = JSON.parse(payloadText) as GeminiApiResponse;
    } catch {
      return null;
    }

    if (parsed.error?.message) {
      throw new AiProviderError(`Gemini stream error: ${parsed.error.message}`);
    }
    if (parsed.promptFeedback?.blockReason) {
      throw new AiProviderError(
        `Gemini blocked the response (${parsed.promptFeedback.blockReason}).`,
      );
    }

    const parts = parsed.candidates?.[0]?.content?.parts ?? [];
    const token = parts
      .filter((part) => !part.thought && typeof part.text === "string")
      .map((part) => part.text ?? "")
      .join("");
    return token || null;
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
        const token = parseSseLine(line);
        if (token) yield token;
        newlineIndex = buffer.indexOf("\n");
      }
    }

    buffer += decoder.decode();
    for (const line of buffer.split("\n")) {
      const token = parseSseLine(line);
      if (token) yield token;
    }
  } catch (error) {
    if (signal?.aborted) return;
    if (error instanceof AiProviderError) throw error;
    throw new AiProviderError(
      `Gemini stream interrupted: ${error instanceof Error ? error.message : String(error)}`,
    );
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // ignore cleanup errors
    }
  }
}
