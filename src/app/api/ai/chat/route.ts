import { OllamaError } from "@/lib/ai/ollama";
import { answerQuestion, streamAnswerQuestion } from "@/lib/ai/rag";
import { checkRateLimit, getClientKey } from "@/lib/ai/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatRequest {
  question: string;
  stream?: boolean;
}

function jsonError(message: string, status: number, headers?: HeadersInit) {
  return Response.json({ error: message }, { status, headers });
}

/**
 * POST /api/ai/chat
 * Body: { "question": "What projects use MongoDB?" }
 *
 * Runs the RAG pipeline (semantic search + local Ollama model) and returns:
 * { answer, sources, model }
 */
export async function POST(request: Request) {
  const clientKey = getClientKey(request);
  const rate = checkRateLimit(clientKey);

  if (!rate.allowed) {
    return jsonError(
      "Too many questions. Please wait a minute and try again.",
      429,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  if (!body || typeof body !== "object") {
    return jsonError("Request body must be a JSON object.", 400);
  }

  const parsedBody = body as Partial<ChatRequest>;
  const rawQuestion = parsedBody.question;
  if (typeof rawQuestion !== "string") {
    return jsonError("Field 'question' must be a string.", 400);
  }

  const question = rawQuestion.trim();
  if (!question) {
    return jsonError("Please enter a question.", 400);
  }
  if (question.length > 1000) {
    return jsonError("Question is too long (max 1000 characters).", 400);
  }

  const wantsStream = parsedBody.stream === true;

  try {
    if (wantsStream) {
      const rag = await streamAnswerQuestion(question, {
        topK: 5,
        signal: request.signal,
      });

      const encoder = new TextEncoder();
      const ndjson = new ReadableStream<Uint8Array>({
        async start(controller) {
          const send = (payload: unknown) => {
            controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
          };

          try {
            send({
              type: "meta",
              model: rag.model,
              sources: rag.sources,
            });

            for await (const token of rag.stream) {
              if (token) send({ type: "token", content: token });
            }
            send({ type: "done" });
          } catch (error) {
            if (!request.signal.aborted) {
              console.error("[api/ai/chat] Stream error:", error);
              send({
                type: "error",
                error:
                  "The answer stream was interrupted. Please try again.",
              });
            }
          } finally {
            try {
              controller.close();
            } catch {
              // stream already closed/cancelled
            }
          }
        },
      });

      return new Response(ndjson, {
        status: 200,
        headers: {
          "Content-Type": "application/x-ndjson; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          "X-Accel-Buffering": "no",
        },
      });
    }

    const result = await answerQuestion(question, { topK: 5 });

    return Response.json(
      {
        answer: result.answer,
        sources: result.sources,
        model: result.model,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof OllamaError) {
      console.error("[api/ai/chat] Ollama error:", error.message);
      return jsonError(
        "The AI assistant is currently unavailable. Make sure the local AI service is running and try again.",
        503,
      );
    }

    const message = error instanceof Error ? error.message : "";
    if (
      message.includes("No embeddings") ||
      message.includes("Run `npm run ai:index`") ||
      message.includes("do not match")
    ) {
      console.error("[api/ai/chat] Index not ready:", message);
      return jsonError(
        "The AI index is not ready yet. Please run the content indexer and try again.",
        503,
      );
    }

    console.error("[api/ai/chat] Unexpected error:", error);
    return jsonError(
      "Something went wrong while generating an answer. Please try again.",
      500,
    );
  }
}

export function GET() {
  return Response.json(
    { error: "Method not allowed. Send a POST request with { question }." },
    { status: 405, headers: { Allow: "POST" } },
  );
}
