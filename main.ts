import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One Line From a Houseplant That Has Given Up
// The final line is embedded as a constant so this file is self-contained
// and never reads any external file for its content.
const ENTRY =
  "I lean toward the window from habit, not hope, and my last leaf has filed for divorce.";

function parseOutputDir(argv) {
  let outputDir = "/output";
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--output") {
      if (i + 1 >= argv.length) {
        console.error("Missing value for --output");
        process.exit(1);
      }
      outputDir = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("--output=")) {
      outputDir = arg.slice("--output=".length);
      if (!outputDir) {
        console.error("Missing value for --output");
        process.exit(1);
      }
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(1);
    }
  }
  return outputDir;
}

const outputDir = parseOutputDir(process.argv.slice(2));

// Revision: validation is extracted into its own function so the rules live
// in one place and can be checked independently of the output plumbing.
// It is also tightened beyond the first version: double spaces, leading or
// trailing whitespace, and zero words are now rejected, because any of
// those would make the written line differ from the clean final text even
// while passing the length and sentence checks. The entry itself is
// unchanged by this revision.
function validateEntry(entry) {
  if (entry.includes("\n") || entry.includes("\r")) {
    return "Entry must be a single line";
  }
  if (entry.length < 1 || entry.length > 160) {
    return "Entry must be 1-160 characters";
  }
  if (entry !== entry.trim()) {
    return "Entry must not have leading or trailing whitespace";
  }
  if (entry.includes("  ")) {
    return "Entry must not contain double spaces";
  }
  const words = entry.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return "Entry must contain at least one word";
  }
  const terminators = entry.match(/[.!?]/g) || [];
  if (terminators.length !== 1 || !/[.!?]$/.test(entry)) {
    return "Entry must be exactly one sentence";
  }
  return null;
}

const validationError = validateEntry(ENTRY);
if (validationError) {
  console.error(validationError);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), ENTRY + "\n", "utf8");
console.log(ENTRY);
