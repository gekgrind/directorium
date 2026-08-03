/**
 * Board data source — THE swappable module boundary.
 *
 * Everything downstream (store, scene, panels) consumes `boardData` through
 * the `BoardDataSource` interface and nothing else. Replacing mocks with a
 * real backend means implementing this interface elsewhere and swapping the
 * export — no consumer changes.
 *
 * Consistency by construction: seeds author only positions, confidences and
 * copy. Tallies, decisions, consensus bands, dissent/divergence flags and
 * all analytics are derived here, so the dataset cannot contradict itself.
 *
 * Import discipline: runtime imports between lib/directorium modules are
 * RELATIVE (alias-free), so the data layer compiles standalone with a
 * minimal scratch tsconfig — that is how mock/run-integrity-check.ts runs
 * (tsc → CJS → node; plain Node cannot execute these files directly because
 * the relative imports are extensionless). `@/` aliases appear only in
 * type-only imports, which are erased at compile time. All date math uses
 * authored ISO constants — never Date.now() — so server and client renders
 * are identical.
 */

import {
  BRAIN_IDS,
  type BoardQuery,
  type BoardVerdict,
  type Brain,
  type BrainAnalytics,
  type BrainId,
  type ConsensusBand,
  type DebateTurn,
  type DomainHeatmap,
  type QueryDomain,
  type VerdictDecision,
  type Vote,
  type VotePosition,
  type VoteTally,
} from "./board-types";
import { MOCK_BRAINS } from "./mock/brains";
import { HISTORY_SEEDS, type HistorySeed } from "./mock/history";
import {
  ACTIVE_DEBATE,
  ACTIVE_QUERY,
  ACTIVE_VOTE_SEEDS,
} from "./mock/active";

export interface BoardDataSource {
  getBrains(): readonly Brain[];
  getBrain(id: BrainId): Brain;
  /** The query currently before the board, or null when the board is idle. */
  getActiveQuery(): BoardQuery | null;
  /** Decided queries, newest first. */
  getQueries(): readonly BoardQuery[];
  getQuery(queryId: string): BoardQuery | undefined;
  /** Votes for one query (submitted votes only while the query is active). */
  getVotes(queryId: string): readonly Vote[];
  /** One brain's decided votes, newest first — the panel vote timeline. */
  getVotesByBrain(brainId: BrainId): readonly Vote[];
  /** Verdict for a decided query; undefined while active. */
  getVerdict(queryId: string): BoardVerdict | undefined;
  /** Full Deliberation transcript; empty for verdict-only queries. */
  getDebate(queryId: string): readonly DebateTurn[];
  getBrainAnalytics(brainId: BrainId): BrainAnalytics;
}

// ─── Derivation helpers ──────────────────────────────────────────────────────

const ALL_DOMAINS: readonly QueryDomain[] = [
  "product",
  "pricing",
  "fundraising",
  "hiring",
  "go-to-market",
  "operations",
  "legal-compliance",
  "partnerships",
];

const addMinutesIso = (iso: string, minutes: number): string =>
  new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();

const tallyOf = (positions: readonly VotePosition[]): VoteTally => {
  const tally: VoteTally = { for: 0, against: 0, abstain: 0 };
  for (const p of positions) tally[p] += 1;
  return tally;
};

/** Unique strictly-greatest position, or null on a tie. */
const majorityOf = (tally: VoteTally): VotePosition | null => {
  const entries = Object.entries(tally) as [VotePosition, number][];
  entries.sort((a, b) => b[1] - a[1]);
  if (entries[0][1] === entries[1][1]) return null;
  return entries[0][0];
};

const decisionOf = (tally: VoteTally): VerdictDecision => {
  if (tally.for > tally.against) return "approved";
  if (tally.against > tally.for) return "rejected";
  return "conditional";
};

const consensusOf = (tally: VoteTally): ConsensusBand => {
  const total = tally.for + tally.against + tally.abstain;
  if (
    total > 0 &&
    (tally.for === total || tally.against === total || tally.abstain === total)
  ) {
    return "unanimous";
  }
  return Math.abs(tally.for - tally.against) <= 1 ? "contested" : "split";
};

const isAligned = (position: VotePosition, decision: VerdictDecision): boolean =>
  (decision === "approved" && position === "for") ||
  (decision === "rejected" && position === "against");

const divergedFromFinal = (
  position: VotePosition,
  decision: VerdictDecision,
): boolean =>
  (decision === "approved" && position === "against") ||
  (decision === "rejected" && position === "for");

/**
 * boardConfidence = avg(confidence of decision-aligned votes) × the aligned
 * share of SUBMITTED votes (aligned / votes.length — 6 for a full board).
 * The never-hit "conditional" edge falls back to half the overall mean.
 */
const boardConfidenceOf = (
  votes: readonly Vote[],
  decision: VerdictDecision,
): number => {
  const aligned = votes.filter((v) => isAligned(v.position, decision));
  if (aligned.length === 0) {
    const mean = votes.reduce((s, v) => s + v.confidence, 0) / votes.length;
    return round3(mean * 0.5);
  }
  const meanAligned =
    aligned.reduce((s, v) => s + v.confidence, 0) / aligned.length;
  return round3(meanAligned * (aligned.length / votes.length));
};

const round3 = (n: number): number => Math.round(n * 1000) / 1000;

// ─── Expansion: seeds → votes + verdicts ─────────────────────────────────────

type DecidedQuery = {
  query: BoardQuery;
  votes: readonly Vote[];
  verdict: BoardVerdict;
};

const expandHistorySeed = (seed: HistorySeed): DecidedQuery => {
  const positions = BRAIN_IDS.map((id) => seed.stances[id].position);
  const tally = tallyOf(positions);
  const majority = majorityOf(tally);
  const decision = decisionOf(tally);

  const votes: Vote[] = BRAIN_IDS.map((brainId) => {
    const s = seed.stances[brainId];
    return {
      id: `v-${seed.id}-${brainId}`,
      queryId: seed.id,
      brainId,
      position: s.position,
      confidence: s.confidence,
      rationale: {
        summary: s.summary,
        keyConsiderations: s.considerations,
        notes: s.notes,
      },
      dissentsFromMajority: majority !== null && s.position !== majority,
      divergedFromFinal: divergedFromFinal(s.position, decision),
      timeToDecisionMs: s.minutesToDecision * 60_000,
      submittedAt: addMinutesIso(seed.askedAt, s.minutesToDecision),
    };
  });

  const query: BoardQuery = {
    id: seed.id,
    question: seed.question,
    context: seed.context,
    domain: seed.domain,
    urgency: seed.urgency,
    mode: "verdict-only",
    status: "decided",
    askedAt: seed.askedAt,
  };

  const verdict: BoardVerdict = {
    queryId: seed.id,
    decision,
    tally,
    boardConfidence: boardConfidenceOf(votes, decision),
    consensus: consensusOf(tally),
    brief: seed.brief,
    dissentSummary: seed.dissentSummary,
    decidedAt: seed.decidedAt,
  };

  return { query, votes, verdict };
};

const DECIDED: readonly DecidedQuery[] = HISTORY_SEEDS.map(expandHistorySeed);

// ─── Active query expansion ──────────────────────────────────────────────────

const ACTIVE_BOARD_QUERY: BoardQuery = {
  id: ACTIVE_QUERY.id,
  question: ACTIVE_QUERY.question,
  context: ACTIVE_QUERY.context,
  domain: ACTIVE_QUERY.domain,
  urgency: ACTIVE_QUERY.urgency,
  mode: ACTIVE_QUERY.mode,
  status: ACTIVE_QUERY.status,
  askedAt: ACTIVE_QUERY.askedAt,
};

const ACTIVE_VOTES: readonly Vote[] = (() => {
  const submitted = BRAIN_IDS.filter((id) => ACTIVE_VOTE_SEEDS[id]);
  const emerging = majorityOf(
    tallyOf(submitted.map((id) => ACTIVE_VOTE_SEEDS[id]!.position)),
  );
  return submitted.map((brainId) => {
    const s = ACTIVE_VOTE_SEEDS[brainId]!;
    return {
      id: `v-${ACTIVE_QUERY.id}-${brainId}`,
      queryId: ACTIVE_QUERY.id,
      brainId,
      position: s.position,
      confidence: s.confidence,
      rationale: {
        summary: s.summary,
        keyConsiderations: s.considerations,
        notes: s.notes,
      },
      dissentsFromMajority: emerging !== null && s.position !== emerging,
      divergedFromFinal: false,
      timeToDecisionMs: s.minutesToDecision * 60_000,
      submittedAt: addMinutesIso(ACTIVE_QUERY.askedAt, s.minutesToDecision),
    };
  });
})();

// ─── Analytics ───────────────────────────────────────────────────────────────

const emptyHeatmap = (): DomainHeatmap => {
  const map = {} as DomainHeatmap;
  for (const d of ALL_DOMAINS) map[d] = { votes: 0, dissents: 0 };
  return map;
};

const computeAnalytics = (brainId: BrainId): BrainAnalytics => {
  const rows = DECIDED.map((d) => ({
    domain: d.query.domain,
    decision: d.verdict.decision,
    vote: d.votes.find((v) => v.brainId === brainId)!,
  }));

  const total = rows.length;
  const aligned = rows.filter((r) => isAligned(r.vote.position, r.decision));
  const dissents = rows.filter((r) => r.vote.dissentsFromMajority);

  const heatmap = emptyHeatmap();
  for (const r of rows) {
    heatmap[r.domain].votes += 1;
    if (r.vote.dissentsFromMajority) heatmap[r.domain].dissents += 1;
  }

  const alignment = {} as Record<BrainId, number>;
  for (const other of BRAIN_IDS) {
    if (other === brainId) {
      alignment[other] = 1;
      continue;
    }
    const matches = DECIDED.filter((d) => {
      const mine = d.votes.find((v) => v.brainId === brainId)!;
      const theirs = d.votes.find((v) => v.brainId === other)!;
      return mine.position === theirs.position;
    }).length;
    alignment[other] = round3(matches / DECIDED.length);
  }

  return {
    brainId,
    totalVotes: total,
    agreementRate: round3(aligned.length / total),
    dissentRate: round3(dissents.length / total),
    averageConfidence: round3(
      rows.reduce((s, r) => s + r.vote.confidence, 0) / total,
    ),
    averageTimeToDecisionMs: Math.round(
      rows.reduce((s, r) => s + r.vote.timeToDecisionMs, 0) / total,
    ),
    domainHeatmap: heatmap,
    alignment,
  };
};

const ANALYTICS: Record<BrainId, BrainAnalytics> = (() => {
  const out = {} as Record<BrainId, BrainAnalytics>;
  for (const id of BRAIN_IDS) out[id] = computeAnalytics(id);
  return out;
})();

// ─── Data source ─────────────────────────────────────────────────────────────

const DECIDED_BY_ID = new Map(DECIDED.map((d) => [d.query.id, d]));

const DECIDED_NEWEST_FIRST: readonly BoardQuery[] = [...DECIDED]
  .sort((a, b) => b.query.askedAt.localeCompare(a.query.askedAt))
  .map((d) => d.query);

const BRAINS_ORDERED: readonly Brain[] = BRAIN_IDS.map(
  (id) => MOCK_BRAINS[id],
);

const mockBoardData: BoardDataSource = {
  getBrains: () => BRAINS_ORDERED,
  getBrain: (id) => MOCK_BRAINS[id],
  getActiveQuery: () => ACTIVE_BOARD_QUERY,
  getQueries: () => DECIDED_NEWEST_FIRST,
  getQuery: (queryId) =>
    queryId === ACTIVE_BOARD_QUERY.id
      ? ACTIVE_BOARD_QUERY
      : DECIDED_BY_ID.get(queryId)?.query,
  getVotes: (queryId) =>
    queryId === ACTIVE_BOARD_QUERY.id
      ? ACTIVE_VOTES
      : (DECIDED_BY_ID.get(queryId)?.votes ?? []),
  getVotesByBrain: (brainId) =>
    [...DECIDED]
      .sort((a, b) => b.query.askedAt.localeCompare(a.query.askedAt))
      .map((d) => d.votes.find((v) => v.brainId === brainId))
      .filter((v): v is Vote => v !== undefined),
  getVerdict: (queryId) => DECIDED_BY_ID.get(queryId)?.verdict,
  getDebate: (queryId) =>
    queryId === ACTIVE_BOARD_QUERY.id ? ACTIVE_DEBATE : [],
  getBrainAnalytics: (brainId) => ANALYTICS[brainId],
};

/** The one swappable boundary. Consumers import this and the types — only. */
export const boardData: BoardDataSource = mockBoardData;

// ─── Integrity validation (dev tooling / CI script) ──────────────────────────

/**
 * Pure integrity check over the mock dataset. Returns human-readable
 * problems; empty array means the dataset is internally consistent.
 */
export const validateMockIntegrity = (): string[] => {
  const problems: string[] = [];

  const decidedVotes = DECIDED.flatMap((d) => d.votes);
  if (decidedVotes.length < 40) {
    problems.push(
      `expected ≥40 historical votes, found ${decidedVotes.length}`,
    );
  }

  for (const d of DECIDED) {
    if (d.votes.length !== 6) {
      problems.push(`${d.query.id}: expected 6 votes, found ${d.votes.length}`);
    }
    const seen = new Set(d.votes.map((v) => v.brainId));
    if (seen.size !== 6) problems.push(`${d.query.id}: duplicate brain votes`);
    if (d.verdict.decision !== decisionOf(d.verdict.tally)) {
      problems.push(`${d.query.id}: decision does not match tally`);
    }
    const sum =
      d.verdict.tally.for + d.verdict.tally.against + d.verdict.tally.abstain;
    if (sum !== 6) problems.push(`${d.query.id}: tally does not sum to 6`);
  }

  for (const v of [...decidedVotes, ...ACTIVE_VOTES]) {
    if (!v.rationale.summary.trim()) problems.push(`${v.id}: empty summary`);
    if (v.rationale.keyConsiderations.length !== 3) {
      problems.push(`${v.id}: expected 3 considerations`);
    }
    if (v.confidence < 0 || v.confidence > 1) {
      problems.push(`${v.id}: confidence out of range`);
    }
    if (v.rationale.notes !== null && !v.rationale.notes.trim()) {
      problems.push(`${v.id}: notes present but empty`);
    }
  }

  for (const d of DECIDED) {
    for (const v of d.votes) {
      if (v.submittedAt > d.verdict.decidedAt) {
        problems.push(`${v.id}: submitted after the verdict was decided`);
      }
      if (v.submittedAt < d.query.askedAt) {
        problems.push(`${v.id}: submitted before the query was asked`);
      }
    }
  }

  const consensusBands = new Set(DECIDED.map((d) => d.verdict.consensus));
  for (const band of ["unanimous", "split", "contested"] as const) {
    if (!consensusBands.has(band)) {
      problems.push(`no ${band} verdict in history — panels need one`);
    }
  }

  if (ACTIVE_VOTES.length !== 5) {
    problems.push(`expected 5 active votes, found ${ACTIVE_VOTES.length}`);
  }
  if (ACTIVE_VOTES.some((v) => v.brainId === "grok")) {
    problems.push("grok should still be deliberating on the active query");
  }

  for (const id of BRAIN_IDS) {
    const a = ANALYTICS[id];
    for (const other of BRAIN_IDS) {
      if (Math.abs(a.alignment[other] - ANALYTICS[other].alignment[id]) > 1e-9) {
        problems.push(`alignment asymmetry: ${id}↔${other}`);
      }
    }
    if (a.agreementRate < 0 || a.agreementRate > 1) {
      problems.push(`${id}: agreementRate out of range`);
    }
    // Every brain must dissent at least once, or its alignment row is a flat
    // 100% and its divergence drill-down can never be exercised in the UI.
    if (a.dissentRate === 0) {
      problems.push(`${id}: never dissents — drill-down UI unreachable`);
    }
    if (a.agreementRate === 1) {
      problems.push(`${id}: agrees with every final decision — flat analytics`);
    }
  }

  if (ACTIVE_DEBATE.some((t, i) => t.sequence !== i + 1)) {
    problems.push("debate sequence numbers are not contiguous");
  }
  const seenTurnIds = new Set<string>();
  let prevTimestamp = "";
  for (const t of ACTIVE_DEBATE) {
    if (t.respondsTo !== null && !seenTurnIds.has(t.respondsTo)) {
      problems.push(
        `${t.id}: respondsTo must reference an EARLIER turn (got ${t.respondsTo})`,
      );
    }
    if (t.timestamp <= prevTimestamp) {
      problems.push(`${t.id}: debate timestamps must strictly increase`);
    }
    seenTurnIds.add(t.id);
    prevTimestamp = t.timestamp;
  }

  return problems;
};
