import { loadEnvFiles } from "./lib/load-env";

const SAMPLE_QUERIES = [
  "Which projects use MongoDB?",
  "Does Ramduth have experience with React and Next.js?",
  "What services does Ramduth offer?",
  "What is Ramduth's education?",
];

/**
 * Stage 6 verification script.
 * Runs semantic search against the stored embedding index.
 *
 * Usage:
 *   npm run ai:search
 *   npm run ai:search -- "Which project uses authentication?"
 */
async function main() {
  loadEnvFiles();
  const { semanticSearch } = await import("../src/lib/ai/search");

  const cliQuery = process.argv.slice(2).join(" ").trim();
  const queries = cliQuery ? [cliQuery] : SAMPLE_QUERIES;

  for (const query of queries) {
    console.log(`\n========================================`);
    console.log(`Query: "${query}"`);

    const response = await semanticSearch(query, { topK: 5 });
    console.log(
      `Index: ${response.totalChunks} chunks (${response.backend}) | Showing ${response.results.length}`,
    );

    response.results.forEach((result, index) => {
      console.log(
        `\n${index + 1}. [${result.score.toFixed(4)}] ${result.title} (${result.type})`,
      );
      console.log(`   id: ${result.chunkId}`);
      console.log(
        `   text: ${result.text.slice(0, 160).replace(/\s+/g, " ")}${result.text.length > 160 ? "..." : ""}`,
      );
    });
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\nSearch failed:");
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
