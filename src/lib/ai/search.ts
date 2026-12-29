import { embedText } from "@/lib/ai/ollama";
import { getAllEmbeddings, type StorageBackend } from "@/lib/ai/store";
import type { ChunkType } from "@/lib/ai/extract";

export interface SearchResult {
  chunkId: string;
  type: string;
  title: string;
  text: string;
  href: string | null;
  metadata: Record<string, string | number | boolean | null>;
  score: number;
}

export interface SemanticSearchResponse {
  query: string;
  backend: StorageBackend;
  totalChunks: number;
  results: SearchResult[];
}

export interface SemanticSearchOptions {
  topK?: number;
  minScore?: number;
  types?: ChunkType[];
  /** Disable the lightweight intent-based type boosts (default: enabled). */
  disableIntentBoost?: boolean;
}

export type TypeBoosts = Partial<Record<ChunkType, number>>;

const INTENT_RULES: Array<{
  pattern: RegExp;
  type: ChunkType;
  boost: number;
}> = [
  {
    pattern:
      /\b(projects?|built|build|building|case stud(?:y|ies)|apps?|applications?)\b/i,
    type: "project",
    boost: 0.13,
  },
  {
    pattern: /\b(services?|offer(?:s|ed|ing)?|hire|freelanc(?:e|ing)|help with)\b/i,
    type: "service",
    boost: 0.1,
  },
  {
    pattern:
      /\b(work experience|worked|work(?:ed)? at|company|companies|employer|job|role|career|position)\b/i,
    type: "experience",
    boost: 0.1,
  },
  {
    pattern:
      /\b(education|study|studied|degree|college|university|school|academic)\b/i,
    type: "education",
    boost: 0.1,
  },
  {
    pattern: /\b(skills?|technolog(?:y|ies)|tech stack|stack|know|familiar|proficien(?:t|cy))\b/i,
    type: "skills",
    boost: 0.05,
  },
];

/**
 * A tiny hybrid-search helper: short, keyword-rich chunks (skills/profile)
 * can outrank a project chunk for questions like "What projects has Ramduth
 * built with MongoDB?". Detecting obvious intent keywords lets us nudge the
 * relevant content type up without calling another LLM.
 */
export function detectTypeBoosts(query: string): TypeBoosts {
  const boosts: TypeBoosts = {};
  for (const rule of INTENT_RULES) {
    if (rule.pattern.test(query)) {
      boosts[rule.type] = (boosts[rule.type] ?? 0) + rule.boost;
    }
  }
  return boosts;
}

/**
 * Cosine similarity between two vectors: dot(a, b) / (|a| * |b|).
 * Returns a value between -1 and 1 (higher = more similar).
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(
      `Cannot compare vectors with different dimensions (${a.length} vs ${b.length}).`,
    );
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Embeds a query and returns the most similar portfolio chunks from the index.
 */
export async function semanticSearch(
  query: string,
  options: SemanticSearchOptions = {},
): Promise<SemanticSearchResponse> {
  const cleaned = query.trim();
  if (!cleaned) {
    throw new Error("Search query cannot be empty.");
  }

  const { topK = 5, minScore = 0, types, disableIntentBoost = false } = options;

  const { backend, records } = await getAllEmbeddings();
  if (records.length === 0) {
    throw new Error(
      "No embeddings are stored yet. Run `npm run ai:index` to build the index.",
    );
  }

  const queryVector = await embedText(cleaned);

  const allowedTypes = types ? new Set<string>(types) : null;
  const candidates = records.filter(
    (record) =>
      record.vector.length === queryVector.length &&
      (!allowedTypes || allowedTypes.has(record.type)),
  );

  if (candidates.length === 0) {
    throw new Error(
      `Stored embeddings do not match the current embedding dimensions (${queryVector.length}). Run \`npm run ai:index\` to rebuild them.`,
    );
  }

  const typeBoosts = disableIntentBoost ? {} : detectTypeBoosts(cleaned);

  const scored: SearchResult[] = candidates.map((record) => {
    const semanticScore = cosineSimilarity(queryVector, record.vector);
    const boost = typeBoosts[record.type as ChunkType] ?? 0;
    return {
      chunkId: record.chunkId,
      type: record.type,
      title: record.title,
      text: record.text,
      href: record.href,
      metadata: record.metadata,
      score: semanticScore + boost,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const results = scored
    .filter((result) => result.score >= minScore)
    .slice(0, Math.max(0, topK));

  return {
    query: cleaned,
    backend,
    totalChunks: records.length,
    results,
  };
}
