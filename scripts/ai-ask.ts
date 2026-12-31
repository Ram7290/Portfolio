import { loadEnvFiles } from "./lib/load-env";

const SAMPLE_QUESTIONS = [
  "What projects has Ramduth built with MongoDB?",
  "What services does Ramduth offer?",
  "Has Ramduth worked at Google?",
];

/**
 * Stage 7 verification script.
 * Runs the full RAG pipeline (retrieve -> prompt -> local LLM answer).
 *
 * Usage:
 *   npm run ai:ask
 *   npm run ai:ask -- "Which project uses authentication?"
 */
async function main() {
  loadEnvFiles();
  const { answerQuestion } = await import("../src/lib/ai/rag");

  const cliQuestion = process.argv.slice(2).join(" ").trim();
  const questions = cliQuestion ? [cliQuestion] : SAMPLE_QUESTIONS;

  for (const question of questions) {
    console.log(`\n========================================`);
    console.log(`Q: ${question}`);

    const startedAt = Date.now();
    const result = await answerQuestion(question, { topK: 5 });
    console.log(`A: ${result.answer}`);
    console.log(
      `\n(model: ${result.model}, ${Date.now() - startedAt} ms, sources: ${result.sources.length})`,
    );
    result.sources.forEach((source, index) => {
      console.log(
        `  ${index + 1}. [${source.score}] ${source.title} (${source.type}) ${source.href ?? ""}`,
      );
    });
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\nAI answer failed:");
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
