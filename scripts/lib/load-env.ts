import { readFileSync } from "node:fs";

/**
 * Minimal .env loader so CLI scripts work outside Next.js
 * (tsx does not load .env / .env.local automatically).
 * Real environment variables always take precedence.
 */
export function loadEnvFiles(): void {
  for (const file of [".env", ".env.local"]) {
    try {
      const contents = readFileSync(file, "utf8");
      for (const line of contents.split(/\r?\n/)) {
        const match = line.match(
          /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/,
        );
        if (match && !(match[1] in process.env)) {
          process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
        }
      }
    } catch {
      // Missing env file is fine - defaults / shell env are used.
    }
  }
}
