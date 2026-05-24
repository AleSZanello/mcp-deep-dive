/**
 * Resolve the notes directory.
 *
 * Order:
 *   1. NOTES_DIR env var
 *   2. ./examples/sample-notes (when present)
 *   3. ./notes-data (default; created on first write)
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";

export function resolveNotesDir(): string {
  if (process.env.NOTES_DIR) return resolve(process.env.NOTES_DIR);
  const samples = resolve(process.cwd(), "examples/sample-notes");
  if (existsSync(samples)) return samples;
  return resolve(process.cwd(), "notes-data");
}
