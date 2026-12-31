import { getActiveChatModel } from "@/lib/ai/config";
import {
  chatComplete,
  chatStream,
  type ChatStreamOptions,
  type OllamaChatMessage,
} from "@/lib/ai/ollama";
import {
  semanticSearch,
  type SemanticSearchOptions,
  type SearchResult,
} from "@/lib/ai/search";

export interface RagSource {
  chunkId: string;
  type: string;
  title: string;
  href: string | null;
  score: number;
}

export interface RagAnswer {
  question: string;
  answer: string;
  sources: RagSource[];
  model: string;
}

export const NO_ANSWER_TEXT =
  "I don't have that information in Ramduth's portfolio yet. Feel free to reach out through the contact page for anything else.";

function validateQuestion(question: string): string {
  const cleaned = question.trim();
  if (!cleaned) {
    throw new Error("Question cannot be empty.");
  }
  if (cleaned.length > 1000) {
    throw new Error("Question is too long (max 1000 characters).");
  }
  return cleaned;
}

function toSources(results: SearchResult[]): RagSource[] {
  return results.map((result) => ({
    chunkId: result.chunkId,
    type: result.type,
    title: result.title,
    href: result.href,
    score: Number(result.score.toFixed(4)),
  }));
}

async function* fallbackStream(text: string): AsyncGenerator<string> {
  yield text;
}

function formatContext(results: SearchResult[]): string {
  return results
    .map(
      (result, index) =>
        `[Source ${index + 1}] ${result.title} (${result.type})${
          result.href ? ` - ${result.href}` : ""
        }\n${result.text}`,
    )
    .join("\n\n");
}

/**
 * Builds the chat messages sent to the LLM.
 * The system prompt enforces grounding: answer ONLY from the retrieved context.
 */
export function buildRagMessages(
  question: string,
  results: SearchResult[],
): OllamaChatMessage[] {
  const systemPrompt = `You are the AI assistant on Ramduth Rajesh's portfolio website.

Answer the visitor's question using ONLY the portfolio information in the CONTEXT below.

Rules:
1. Use only facts found in the context. Never invent or guess employers, dates, projects, skills, links, or contact details.
2. If the answer is not present in the context, reply exactly:
"${NO_ANSWER_TEXT}"
3. If the visitor asks about projects, only name projects whose specific titles appear in the context. Never present services, skills, or general descriptions as if they were projects.
4. Be concise and professional. Use 2-4 short sentences or brief bullet points.
5. Refer to Ramduth in the third person where natural (e.g. "Ramduth has built...").
6. Do not mention "context", "sources", "chunks", or that you were given snippets. Answer naturally.
7. You may mention relevant project titles, technologies, or links when they appear in the context.
8. Format with short paragraphs and simple bullet lists. You may use **bold labels** for key terms and [links](url) when a URL appears in the context. Do not use markdown headings (#) or tables.

IMPORTANT SCOPE RULE:
You must NEVER use your own general knowledge, even if you are certain of the answer. If the question is not about Ramduth or his portfolio (for example: world facts, geography, history, maths, coding help, other people, or current events), reply exactly:
"${NO_ANSWER_TEXT}"

Example of a correct refusal:
Visitor: "What is the capital of France?"
Assistant: "${NO_ANSWER_TEXT}"

CONTEXT:
${formatContext(results)}`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: question },
  ];
}

/**
 * Full RAG pipeline:
 *   question -> semantic search -> prompt with context -> local LLM answer
 */
export async function answerQuestion(
  question: string,
  options: SemanticSearchOptions & { temperature?: number } = {},
): Promise<RagAnswer> {
  const cleaned = validateQuestion(question);
  // Ignore weakly matching chunks so out-of-scope questions are refused
  // deterministically instead of tempting the small LLM to use outside knowledge.
  const { topK = 5, minScore = 0.42, types } = options;
  const search = await semanticSearch(cleaned, { topK, minScore, types });
  const model = getActiveChatModel();

  if (search.results.length === 0) {
    return {
      question: cleaned,
      answer: NO_ANSWER_TEXT,
      sources: [],
      model,
    };
  }

  const messages = buildRagMessages(cleaned, search.results);
  const answer = await chatComplete(messages, {
    temperature: options.temperature ?? 0.1,
  });

  return {
    question: cleaned,
    answer,
    sources: toSources(search.results),
    model,
  };
}

export interface RagStreamAnswer {
  question: string;
  sources: RagSource[];
  model: string;
  stream: AsyncGenerator<string>;
}

export interface RagStreamOptions
  extends SemanticSearchOptions,
    ChatStreamOptions {}

/**
 * Streaming RAG pipeline. Retrieval happens immediately (so errors and sources
 * are ready before the stream starts), then answer tokens are yielded from the
 * local chat model as they are generated.
 */
export async function streamAnswerQuestion(
  question: string,
  options: RagStreamOptions = {},
): Promise<RagStreamAnswer> {
  const cleaned = validateQuestion(question);
  const { topK = 5, minScore = 0.42, types, temperature = 0.1, signal } = options;
  const model = getActiveChatModel();

  const search = await semanticSearch(cleaned, { topK, minScore, types });
  const sources = toSources(search.results);

  if (search.results.length === 0) {
    return {
      question: cleaned,
      sources: [],
      model,
      stream: fallbackStream(NO_ANSWER_TEXT),
    };
  }

  const messages = buildRagMessages(cleaned, search.results);
  return {
    question: cleaned,
    sources,
    model,
    stream: chatStream(messages, { temperature, signal }),
  };
}
