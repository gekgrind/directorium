/**
 * Boardroom domain models.
 *
 * Pure types plus one runtime constant (`BRAIN_IDS`). Import discipline for
 * lib/directorium: value imports between these modules are RELATIVE paths so
 * the data layer compiles standalone with a minimal tsconfig (how the
 * integrity check runs: tsc → CJS → node); `@/` aliases are used only for
 * type-only imports, which are erased at compile time.
 */

import type { BoardMemberSplineName } from "@/components/directorium/board-members";

/** Node identity — the existing Spline-era union is the naming scheme. */
export type BrainId = BoardMemberSplineName;

/** Runtime list of all six ids, type-locked to the union. */
export const BRAIN_IDS: readonly BrainId[] = [
  "claude",
  "gemini",
  "perplexity",
  "chatgpt",
  "mistral",
  "grok",
] as const;

export type VotePosition = "for" | "against" | "abstain";

/** Per-node visual state, driven by the store into the scene. */
export type NodeVisualState =
  | "idle"
  | "deliberating"
  | "voted-for"
  | "voted-against"
  | "abstained"
  | "dissenting";

/** Core Intelligence visual state. */
export type CoreVisualState = "idle" | "deliberating" | "tallying" | "verdict";

export type QueryDomain =
  | "product"
  | "pricing"
  | "fundraising"
  | "hiring"
  | "go-to-market"
  | "operations"
  | "legal-compliance"
  | "partnerships";

export type QueryUrgency = "standard" | "priority" | "critical";

export type QueryMode = "verdict-only" | "full-deliberation";

export type QueryStatus = "deliberating" | "tallying" | "decided";

/** All axes 0..1. Rendered as radar / parallel-axis in brain panels. */
export type TemperamentProfile = {
  riskTolerance: number;
  /** 0 = short horizon, 1 = long horizon. */
  timeHorizon: number;
  evidenceThreshold: number;
  contrarianism: number;
  decisiveness: number;
};

export type Brain = {
  id: BrainId;
  /** Board persona, e.g. "Axiom". */
  persona: string;
  /** Underlying model, e.g. "Claude". */
  model: string;
  /** Role charter — the seat's mandate, shown in the no-active-vote panel. */
  charter: string;
  /** Headline competencies. */
  focus: readonly string[];
  temperament: TemperamentProfile;
};

export type VoteRationale = {
  /** Written rationale, persona voice. */
  summary: string;
  keyConsiderations: readonly string[];
  /** Extended notes surfaced by the historical drill-down. */
  notes: string | null;
};

export type Vote = {
  id: string;
  queryId: string;
  brainId: BrainId;
  position: VotePosition;
  /** 0..1 */
  confidence: number;
  rationale: VoteRationale;
  /**
   * Position differs from the majority position among submitted votes
   * (emerging majority while active, final tally once decided).
   */
  dissentsFromMajority: boolean;
  /**
   * Voted against the direction the board finally took
   * (for on a rejected query / against on an approved one).
   * Always false while the query is still active.
   */
  divergedFromFinal: boolean;
  timeToDecisionMs: number;
  /** ISO 8601. */
  submittedAt: string;
};

export type BoardQuery = {
  id: string;
  question: string;
  context: string | null;
  domain: QueryDomain;
  urgency: QueryUrgency;
  mode: QueryMode;
  status: QueryStatus;
  /** ISO 8601. */
  askedAt: string;
};

export type DebateTurn = {
  id: string;
  queryId: string;
  brainId: BrainId;
  /** 1-based order within the debate. */
  sequence: number;
  /** DebateTurn id this turn responds to, null for openers. */
  respondsTo: string | null;
  content: string;
  /** ISO 8601. */
  timestamp: string;
};

export type VerdictDecision = "approved" | "rejected" | "conditional";

export type ConsensusBand = "unanimous" | "split" | "contested";

export type VoteTally = Record<VotePosition, number>;

export type BoardVerdict = {
  queryId: string;
  decision: VerdictDecision;
  tally: VoteTally;
  /**
   * 0..1 — mean confidence of decision-aligned votes, weighted by the
   * aligned share of submitted votes: avg(alignedConfidence) × (aligned /
   * submitted). For a full six-seat tally, submitted = 6.
   */
  boardConfidence: number;
  consensus: ConsensusBand;
  /** Written brief: why the board decided as it did. */
  brief: string;
  /** Summary of the dissenting position(s); null when unanimous. */
  dissentSummary: string | null;
  /** ISO 8601. */
  decidedAt: string;
};

/** Per-domain engagement cell for the brain-panel heatmap. */
export type DomainEngagement = {
  votes: number;
  dissents: number;
};

export type DomainHeatmap = Record<QueryDomain, DomainEngagement>;

export type BrainAnalytics = {
  brainId: BrainId;
  totalVotes: number;
  /**
   * Share of decided votes aligned with the final decision direction.
   * Abstentions count in the denominator, never the numerator.
   */
  agreementRate: number;
  /** Share of decided votes where dissentsFromMajority is true. */
  dissentRate: number;
  averageConfidence: number;
  averageTimeToDecisionMs: number;
  domainHeatmap: DomainHeatmap;
  /**
   * Pairwise same-position rate vs each board member across decided
   * queries. Self maps to 1.
   */
  alignment: Record<BrainId, number>;
};
