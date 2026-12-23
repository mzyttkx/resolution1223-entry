// One funny line, at most 160 characters, confessing a New Year's
// resolution already broken — and exactly how.
//
// The comedy is in the specificity and the self-deception. The
// resolution is not a vague "get fit" but "the gym at 6 a.m." — a
// time so virtuous it was doomed on arrival. The collapse is dated:
// not "soon" but "by Jan 3", three days in, which is funnier than
// Jan 1 (no effort at all) or February (almost respectable). The
// replacement exercise is "reps of couch-to-fridge", borrowing real
// gym vocabulary ("reps") for a journey measured in leftover pizza —
// and not even fresh pizza, leftovers, the saddest possible fuel.
// The final twist is the rationalization: "calling it progressive
// overload" steals a genuine training principle (gradually lifting
// more) and applies it to carrying increasingly ambitious slices
// back to the couch. The narrator is not just lazy; they have built
// a whole fitness philosophy around the laziness, which is the most
// honest New Year's confession there is.

import * as fs from "node:fs";
import * as path from "node:path";

const LINE =
  "My New Year's resolution was the gym at 6 a.m.; by Jan 3 I was doing reps of couch-to-fridge for leftover pizza, calling it progressive overload.";

const LIMIT = 160; // at most this many characters

// Code-point count, so an apostrophe or dash added in a later edit is
// charged one character — matching how the 160 limit reads to a human.
const charCount = (s: string): number => [...s].length;

function validate(line: string): void {
  const n = charCount(line);
  if (n === 0) throw new Error("confession is empty");
  if (n > LIMIT)
    throw new Error(`confession is ${n} chars, limit is ${LIMIT}`);
  if (/[\r\n\t]/.test(line)) throw new Error("confession must be one clean line");
  if (line !== line.trim())
    throw new Error("confession has leading/trailing whitespace");
  if (/ {2}/.test(line)) throw new Error("confession has a double space");
  if (!/[.!?]$/.test(line))
    throw new Error("confession needs terminal punctuation");
  if (!/^My New Year's resolution\b/.test(line))
    throw new Error("confession must open by owning the resolution");
  // The semicolon is the hinge: virtue before it, collapse after it.
  // Require exactly one so the joke stays a single pivoting sentence.
  if (line.split(";").length !== 2)
    throw new Error("confession needs exactly one semicolon pivot");
  // The collapse must be dated, and dated soon: Jan 1 is no effort,
  // late January is almost respectable — the first week is the joke.
  const collapse = line.match(/\bJan (\d{1,2})\b/);
  if (!collapse) throw new Error("confession must date the collapse");
  const day = Number(collapse[1]);
  if (day < 2 || day > 7)
    throw new Error(`collapse on Jan ${day} is outside the funny first week`);
  if (!/gym/i.test(line) || !/fridge/i.test(line))
    throw new Error("confession needs both the gym and its fridge replacement");
}

/** Atomic same-directory write; a failed run leaves no half-written entry. */
function writeAtomic(dir: string, name: string, contents: string): string {
  fs.mkdirSync(dir, { recursive: true });
  const dest = path.join(dir, name);
  const tmp = path.join(dir, `.${name}.tmp-${process.pid}`);
  try {
    fs.writeFileSync(tmp, contents, "utf8");
    fs.renameSync(tmp, dest);
  } catch (err) {
    fs.rmSync(tmp, { force: true });
    throw err;
  }
  return dest;
}

function main(): void {
  validate(LINE);
  const outputDir =
    process.env.OUTPUT_DIR || process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const outputPath = writeAtomic(outputDir, "entry.txt", LINE + "\n");
  if (fs.readFileSync(outputPath, "utf8") !== LINE + "\n")
    throw new Error("entry.txt on disk does not match the validated line");
  console.log(`Wrote ${outputPath} (${charCount(LINE)} chars, limit ${LIMIT})`);
  console.log(LINE);
}

main();
