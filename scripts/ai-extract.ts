import { extractPortfolioChunks } from "../src/lib/ai/extract";
import {
  placeholderEducation,
  placeholderExperience,
  placeholderProfile,
  placeholderProjects,
  placeholderServices,
  placeholderSkills,
} from "../src/lib/placeholder-data";

/**
 * Stage 3 verification script.
 * Prints all extracted portfolio chunks and one full sample chunk.
 * Run with: npm run ai:extract
 */
const chunks = extractPortfolioChunks({
  profile: placeholderProfile,
  skills: placeholderSkills,
  experience: placeholderExperience,
  projects: placeholderProjects,
  services: placeholderServices,
  education: placeholderEducation,
});

console.log(`Total chunks: ${chunks.length}\n`);

const counts = chunks.reduce<Record<string, number>>((acc, chunk) => {
  acc[chunk.type] = (acc[chunk.type] ?? 0) + 1;
  return acc;
}, {});

console.log("Chunks by type:", counts, "\n");
console.log("All chunks:");
for (const chunk of chunks) {
  console.log(`- [${chunk.type}] ${chunk.title} (${chunk.text.length} chars) -> ${chunk.id}`);
}

const sample = chunks.find((chunk) => chunk.type === "project") ?? chunks[0];
console.log("\n--- Sample chunk text ---\n");
console.log(sample.text);
