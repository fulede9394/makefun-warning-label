// The Most Honest Warning Label for Humans — entry emitter.
// Writes one painfully accurate warning label to /output/entry.txt.
// The label itself lives in the config below; the plumbing never touches it.

import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const labelConfig = {
  // One line, 16 words, 94 characters — inside the gate of 1-180 chars.
  // Premise: the universal "five minutes away" lie, told from bed, with a
  // second beat (blaming traffic) so the laugh lands twice in one sentence.
  text: "WARNING: Contents will say 'I'm five minutes away' while still in bed, then blame the traffic.",
  // Grader output location; overridable for local testing via ENTRY_OUT_DIR.
  outDir: process.env.ENTRY_OUT_DIR ?? "/output",
  outName: "entry.txt",
  maxChars: 180,
  maxWords: 25,
};

// The sealed scorer wants UTF-8 text of 1-180 chars, a single line, and the
// task caps the label at 25 words. Check all three before writing anything.
function validate(candidate: string): void {
  const chars = [...candidate].length;
  if (chars === 0) {
    throw new Error("label must not be empty");
  }
  if (chars < 1 || chars > labelConfig.maxChars) {
    throw new Error(
      `label must be 1-${labelConfig.maxChars} chars, got ${chars}`,
    );
  }
  if (candidate.includes("\n") || candidate.includes("\r")) {
    throw new Error("label must be a single line");
  }
  const words = candidate.trim().split(/\s+/).length;
  if (words > labelConfig.maxWords) {
    throw new Error(`label must be at most ${labelConfig.maxWords} words, got ${words}`);
  }
  if (candidate.trim().length === 0) {
    throw new Error("label must not be only whitespace");
  }
}

async function emitLabel(): Promise<string> {
  validate(labelConfig.text);
  await mkdir(labelConfig.outDir, { recursive: true });
  const target = resolve(labelConfig.outDir, labelConfig.outName);
  await writeFile(target, labelConfig.text, "utf8");
  return target;
}

const written = await emitLabel();
console.log(`wrote ${[...labelConfig.text].length} chars to ${written}`);
