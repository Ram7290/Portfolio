import { createHash } from "node:crypto";

import { loadEnvFiles } from "./lib/load-env";
import type { StoredEmbedding } from "../src/lib/ai/types";

const EMBED_BATCH_SIZE = 16;

function hashText(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

function chunk<T>(items: T[], size: number): T[][] {
  const batches: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size));
  }
  return batches;
}

/**
 * Stage 5 script: extracts portfolio chunks, embeds them with Ollama and
 * stores the vectors in MongoDB (or the local .ai-index fallback), then
 * reads them back to verify persistence.
 *
 * Run with: npm run ai:index
 */
async function main() {
  loadEnvFiles();

  // Import env-dependent modules only after .env is loaded so mongodb.ts
  // sees MONGODB_URI from the start.
  const [{ getAiConfig, getActiveEmbedModel }, { extractPortfolioChunks }, { embedTexts }, { loadPortfolioSnapshot }, { getAllEmbeddings, replaceEmbeddings }] =
    await Promise.all([
      import("../src/lib/ai/config"),
      import("../src/lib/ai/extract"),
      import("../src/lib/ai/ollama"),
      import("../src/lib/ai/source"),
      import("../src/lib/ai/store"),
    ]);

  const config = getAiConfig();
  const embedModel = getActiveEmbedModel();
  console.log(`AI provider:     ${config.provider}`);
  if (config.provider === "gemini") {
    console.log(
      `Embedding model: ${embedModel} (${config.geminiEmbedDimensions} dims)\n`,
    );
  } else {
    console.log(`Ollama URL:      ${config.ollamaBaseUrl}`);
    console.log(`Embedding model: ${embedModel}\n`);
  }

  console.log("1. Loading portfolio snapshot...");
  const snapshot = await loadPortfolioSnapshot();
  console.log(
    `   profile="${snapshot.profile.name}", skills=${snapshot.skills.length}, experience=${snapshot.experience.length}, projects=${snapshot.projects.length}, services=${snapshot.services.length}, education=${snapshot.education.length}`,
  );

  console.log("2. Extracting chunks...");
  const chunks = extractPortfolioChunks(snapshot);
  console.log(`   ${chunks.length} chunks extracted`);

  console.log("3. Generating embeddings...");
  const startedAt = Date.now();
  const vectors: number[][] = [];
  for (const batch of chunk(chunks, EMBED_BATCH_SIZE)) {
    const batchVectors = await embedTexts(batch.map((item) => item.text));
    vectors.push(...batchVectors);
  }
  console.log(
    `   ${vectors.length} vectors generated in ${Date.now() - startedAt} ms`,
  );

  const dimensions = new Set(vectors.map((vector) => vector.length));
  if (dimensions.size !== 1) {
    throw new Error(
      `Inconsistent embedding dimensions: ${[...dimensions].join(", ")}`,
    );
  }
  const dimension = vectors[0]?.length ?? 0;

  console.log("4. Saving embeddings...");
  const records: StoredEmbedding[] = chunks.map((item, index) => ({
    chunkId: item.id,
    type: item.type,
    title: item.title,
    text: item.text,
    href: item.href ?? null,
    metadata: item.metadata ?? {},
    vector: vectors[index],
    model: embedModel,
    dimensions: vectors[index].length,
    contentHash: hashText(item.text),
  }));

  const saved = await replaceEmbeddings(records);
  console.log(`   Saved ${saved.count} records to ${saved.backend}`);

  console.log("5. Verifying read-back...");
  const stored = await getAllEmbeddings();
  if (stored.records.length !== records.length) {
    throw new Error(
      `Read-back mismatch: expected ${records.length}, got ${stored.records.length}`,
    );
  }
  const verified = stored.records.every(
    (record) => record.vector.length === dimension,
  );
  if (!verified) {
    throw new Error("Read-back verification failed: vector dimensions differ.");
  }

  console.log(
    `   OK - ${stored.records.length} records read back from ${stored.backend} (${dimension} dims each)`,
  );
  console.log("\nIndexed chunk IDs:");
  for (const record of stored.records) {
    console.log(`- ${record.chunkId} (${record.type}, ${record.dimensions} dims)`);
  }
  console.log("\nIndex complete.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\nIndexing failed:");
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
