/**
 * CLI entry for the mock-data integrity check. Not imported by app code —
 * compile-and-run standalone (any tsconfig with CJS output works):
 *
 *   tsc -p <scratch tsconfig> && node <out>/lib/directorium/mock/run-integrity-check.js
 *
 * Exits non-zero when the dataset is inconsistent. Also verifies the
 * palette reservation rule: no identity hue may equal a semantic hue.
 */

import { boardData, validateMockIntegrity } from "../board-data";
import { BRAIN_IDS } from "../board-types";
import { IDENTITY, SEMANTIC } from "../tokens";

const problems = validateMockIntegrity();

const semanticValues = new Set(
  Object.values(SEMANTIC).map((hex) => hex.toLowerCase()),
);
for (const id of BRAIN_IDS) {
  if (semanticValues.has(IDENTITY[id].toLowerCase())) {
    problems.push(`palette: identity hue for ${id} collides with a semantic colour`);
  }
}

const decidedVoteCount = boardData
  .getQueries()
  .reduce((sum, q) => sum + boardData.getVotes(q.id).length, 0);

console.log("── mock integrity ──");
console.log(`decided queries: ${boardData.getQueries().length}`);
console.log(`historical votes: ${decidedVoteCount}`);
console.log(
  `active votes: ${boardData.getVotes(boardData.getActiveQuery()?.id ?? "").length}`,
);
console.log(
  `debate turns: ${boardData.getDebate(boardData.getActiveQuery()?.id ?? "").length}`,
);
const domainCounts = new Map<string, number>();
for (const q of boardData.getQueries()) {
  domainCounts.set(q.domain, (domainCounts.get(q.domain) ?? 0) + 1);
}
console.log(
  `domain spread: ${[...domainCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([d, n]) => `${d} ${n}`)
    .join(", ")}`,
);

console.log("dissent ranking (rate):");
for (const id of [...BRAIN_IDS].sort(
  (a, b) =>
    boardData.getBrainAnalytics(b).dissentRate -
    boardData.getBrainAnalytics(a).dissentRate,
)) {
  const a = boardData.getBrainAnalytics(id);
  const mins = Math.round(a.averageTimeToDecisionMs / 60_000);
  console.log(
    `  ${a.brainId.padEnd(11)} dissent ${a.dissentRate.toFixed(3)}  agreement ${a.agreementRate.toFixed(3)}  avgConf ${a.averageConfidence.toFixed(3)}  avgTime ${String(mins).padStart(3)}m`,
  );
}

if (problems.length > 0) {
  console.error(`\nFAILED — ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  • ${p}`);
  process.exitCode = 1;
} else {
  console.log("\nOK — dataset internally consistent.");
}
