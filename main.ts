/**
 * make.fun — Cron Job Confessions: A 140-Character One-Line Excuse
 *
 * Writes the fixed competition entry to /output/entry.txt.
 * Entry text is byte-exact; scorer requires UTF-8, 1..140 chars, not all whitespace.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY = "You said 'once a month', but I only know minutes, so I rounded 43,200 of them down to one — I didn't want to be late.";

const OUTPUT_PATH = "/output/entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 140;

function charCount(s: string): number {
  // Scorer counts characters, not code units — count code points.
  return Array.from(s).length;
}

function validate(entry: string): void {
  const n = charCount(entry);
  if (n < MIN_CHARS) throw new Error(`entry too short: ${n} chars`);
  if (n > MAX_CHARS) throw new Error(`entry too long: ${n} chars (max ${MAX_CHARS})`);
  if (entry.trim().length === 0) throw new Error("entry is whitespace only");
  if (entry.includes("\0")) throw new Error("entry contains NUL byte");
}

function emit(entry: string, path: string): void {
  validate(entry);
  const dir = dirname(path);
  mkdirSync(dir, { recursive: true, mode: 0o777 });
  writeFileSync(path, entry + "\n", { encoding: "utf8", mode: 0o644 });

  // Read back: prove what landed on disk matches what the scorer will read.
  const disk = readFileSync(path, "utf8").replace(/\n$/, "");
  if (disk !== entry) throw new Error("read-back mismatch: entry.txt does not round-trip");
  validate(disk);

  const bytes = Buffer.byteLength(readFileSync(path), "utf8");
  if (bytes > MAX_CHARS * 4 + 1) throw new Error(`entry.txt unexpectedly large: ${bytes} bytes`);
}

emit(ENTRY, OUTPUT_PATH);
console.log(`wrote ${OUTPUT_PATH} (${charCount(ENTRY)} chars): ${ENTRY}`);
