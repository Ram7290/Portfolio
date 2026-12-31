import { loadEnvFiles } from "./lib/load-env";

import { extractPortfolioChunks } from "../src/lib/ai/extract";
import { getAiConfig, getActiveEmbedModel } from "../src/lib/ai/config";
import { embedTexts } from "../src/lib/ai/ollama";
import {
  placeholderEducation,
  placeholderExperience,
  placeholderProfile,
  placeholderProjects,
  placeholderServices,
  placeholderSkills,
} from "../src/lib/placeholder-data";

/**
 * Stage 4 verification script.
 * Embeds every portfolio chunk with Ollama and verifies vector dimensions.
 * Run with: npm run ai:embed
 */
async function main() {
  loadEnvFiles();

  const config = getAiConfig();
  console.log(`AI provider:     ${config.provider}`);
  if (config.provider === "gemini") {
    console.log(`Gemini embed model: ${getActiveEmbedModel()}\n`);
  } else {
    console.log(`Ollama URL:      ${config.ollamaBaseUrl}`);
    console.log(`Embedding model: ${config.embedModel}\n`);
  }

  const chunks = extractPortfolioChunks({
    profile: placeholderProfile,
    skills: placeholderSkills,
    experience: placeholderExperience,
    projects: placeholderProjects,
    services: placeholderServices,
    education: placeholderEducation,
  });

  console.log(`Embedding ${chunks.length} chunks...`);
  const startedAt = Date.now();
  const vectors = await embedTexts(chunks.map((chunk) => chunk.text));
  const elapsed = Date.now() - startedAt;

  const dimensions = new Set(vectors.map((vector) => vector.length));
  if (dimensions.size !== 1) {
    throw new Error(`Inconsistent embedding dimensions: ${[...dimensions].join(", ")}`);
  }

  const dimension = vectors[0].length;
  console.log(`Done in ${elapsed} ms`);
  console.log(`Vectors generated: ${vectors.length}`);
  console.log(`Vector dimensions: ${dimension} (all chunks consistent)`);
  console.log(`Sample values: [${vectors[0].slice(0, 5).map((n) => n.toFixed(5)).join(", ")}, ...]`);

  console.log("\nPer-chunk check:");
  chunks.forEach((chunk, index) => {
    console.log(
      `- ${chunk.id}: ${vectors[index].length} dims, text ${chunk.text.length} chars`,
    );
  });
}

main().catch((error) => {
  console.error("\nEmbedding test failed:");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
