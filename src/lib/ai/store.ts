import { promises as fs } from "node:fs";
import path from "node:path";

import { getAiConfig } from "@/lib/ai/config";
import type { StoredEmbedding } from "@/lib/ai/types";
import { isDbConfigured, withDb } from "@/lib/mongodb";
import { EmbeddingModel } from "@/models";

/**
 * Vector storage for portfolio embeddings.
 *
 * Primary store: MongoDB collection (`embeddings`) when MONGODB_URI is set.
 * Fallback store: local JSON file at `.ai-index/embeddings.json` so the AI
 * feature works in local development without a database.
 *
 * No `server-only` marker here because `scripts/ai-index.ts` needs it too.
 */

export type StorageBackend = "mongodb" | "file";

const INDEX_DIR = path.join(process.cwd(), ".ai-index");
const INDEX_FILE = path.join(INDEX_DIR, "embeddings.json");
const INDEX_VERSION = 1;

interface FileIndexPayload {
  version: number;
  model: string;
  dimensions: number;
  updatedAt: string;
  records: StoredEmbedding[];
}

function normalizeRecord(record: Partial<StoredEmbedding>): StoredEmbedding {
  return {
    chunkId: String(record.chunkId ?? ""),
    type: String(record.type ?? "unknown"),
    title: String(record.title ?? ""),
    text: String(record.text ?? ""),
    href: record.href ?? null,
    metadata: (record.metadata ?? {}) as Record<
      string,
      string | number | boolean | null
    >,
    vector: Array.isArray(record.vector) ? record.vector.map(Number) : [],
    model: String(record.model ?? ""),
    dimensions: Number(record.dimensions ?? record.vector?.length ?? 0),
    contentHash: String(record.contentHash ?? ""),
  };
}

async function readFileRecords(): Promise<StoredEmbedding[]> {
  let raw: string;
  try {
    raw = await fs.readFile(INDEX_FILE, "utf8");
  } catch {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as Partial<FileIndexPayload>;
    if (!Array.isArray(parsed.records)) return [];
    return parsed.records.map(normalizeRecord);
  } catch {
    throw new Error(
      "The local AI index file is corrupted. Run `npm run ai:index` to rebuild it.",
    );
  }
}

async function writeFileRecords(records: StoredEmbedding[]): Promise<void> {
  const { embedModel } = getAiConfig();
  const dimensions = records[0]?.dimensions ?? 0;
  const payload: FileIndexPayload = {
    version: INDEX_VERSION,
    model: embedModel,
    dimensions,
    updatedAt: new Date().toISOString(),
    records,
  };

  await fs.mkdir(INDEX_DIR, { recursive: true });
  await fs.writeFile(INDEX_FILE, JSON.stringify(payload, null, 2), "utf8");
}

async function replaceMongoRecords(
  records: StoredEmbedding[],
): Promise<StoredEmbedding[] | null> {
  return withDb(async () => {
    await EmbeddingModel.deleteMany({});
    if (records.length > 0) {
      await EmbeddingModel.insertMany(records);
    }
    return records;
  });
}

/**
 * Replaces the full index with the given records.
 * Returns which backend was actually written to.
 */
export async function replaceEmbeddings(
  records: StoredEmbedding[],
): Promise<{ backend: StorageBackend; count: number }> {
  if (isDbConfigured()) {
    const result = await replaceMongoRecords(records);
    if (result) {
      return { backend: "mongodb", count: result.length };
    }
    console.warn(
      "[ai/store] MongoDB was configured but unavailable; falling back to local file index.",
    );
  }

  await writeFileRecords(records);
  return { backend: "file", count: records.length };
}

/**
 * Reads all stored embeddings. When MongoDB is unavailable it uses the local
 * JSON file fallback.
 */
export async function getAllEmbeddings(): Promise<{
  backend: StorageBackend;
  records: StoredEmbedding[];
}> {
  if (isDbConfigured()) {
    const docs = await withDb(() =>
      EmbeddingModel.find().sort({ chunkId: 1 }).lean(),
    );
    if (docs !== null) {
      const raw = JSON.parse(JSON.stringify(docs)) as Array<
        Partial<StoredEmbedding> & { _id?: unknown }
      >;
      return {
        backend: "mongodb",
        records: raw.map(normalizeRecord),
      };
    }
  }

  return {
    backend: "file",
    records: await readFileRecords(),
  };
}

/** Quick metadata for diagnostics/UI: number of chunks and backend in use. */
export async function getEmbeddingIndexInfo(): Promise<{
  backend: StorageBackend;
  count: number;
  dimensions: number;
  model: string;
}> {
  const { backend, records } = await getAllEmbeddings();
  return {
    backend,
    count: records.length,
    dimensions: records[0]?.dimensions ?? 0,
    model: records[0]?.model ?? getAiConfig().embedModel,
  };
}
