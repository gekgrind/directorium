/**
 * Active-vote seed: one query mid-deliberation. Five of six votes are in;
 * Paradox is still deliberating — the scene shows a live board, not a
 * finished one. Also carries the canned Full Deliberation transcript.
 */

import type { BrainId, DebateTurn, VotePosition } from "../board-types";

export const ACTIVE_QUERY = {
  id: "q-2026-012",
  question: "Sunset the legacy dashboard for all users at the end of August?",
  context:
    "The rebuilt boardroom has run in opt-in beta for six weeks: 38% adoption, task completion up 14%, two accessibility complaints resolved. Maintaining both UIs costs roughly a fifth of frontend capacity.",
  domain: "product",
  urgency: "priority",
  mode: "full-deliberation",
  status: "deliberating",
  askedAt: "2026-07-29T09:00:00Z",
} as const;

export type ActiveVoteSeed = {
  position: VotePosition;
  confidence: number;
  minutesToDecision: number;
  summary: string;
  considerations: readonly [string, string, string];
  notes: string;
};

/** Submitted votes; grok is intentionally absent (still deliberating). */
export const ACTIVE_VOTE_SEEDS: Partial<Record<BrainId, ActiveVoteSeed>> = {
  claude: {
    position: "for",
    confidence: 0.82,
    minutesToDecision: 145,
    summary:
      "Running two interfaces means two versions of the truth about what this product is. A clean sunset with a generous migration window is more honest than an indefinite dual life where the legacy UI quietly rots.",
    considerations: [
      "Dual UIs split the product's identity",
      "Unmaintained legacy rots into betrayal",
      "August window allows dignified migration",
    ],
    notes:
      "Condition worth stating: sunset messaging must lead with what users gain, and the two resolved accessibility issues must stay resolved under load.",
  },
  gemini: {
    position: "for",
    confidence: 0.74,
    minutesToDecision: 95,
    summary:
      "A fifth of frontend capacity is the largest single line item on the engineering budget with no revenue attached. Beta metrics clear every threshold we set when we approved the rebuild.",
    considerations: [
      "20% capacity recovered permanently",
      "Task completion +14% in beta cohort",
      "Adoption tracks the projected S-curve",
    ],
    notes:
      "The 38% opt-in number reads low only against forced-migration baselines; for a six-week voluntary beta it is above median.",
  },
  perplexity: {
    position: "abstain",
    confidence: 0.55,
    minutesToDecision: 75,
    summary:
      "The evidence is six weeks of self-selected beta users — the cohort most likely to love the new UI by construction. The 62% who never opted in have told us nothing yet, and forced-migration case studies cut both ways.",
    considerations: [
      "Beta cohort is self-selected by definition",
      "Non-adopters are the unmeasured majority",
      "Forced-migration outcomes vary widely",
    ],
    notes:
      "Would move to for with one dataset: two weeks of default-on exposure for a random slice of the non-adopter 62%, watching completion and support volume.",
  },
  chatgpt: {
    position: "for",
    confidence: 0.68,
    minutesToDecision: 50,
    summary:
      "The migration path is built, tested, and reversible per account. Operationally the sunset is one flag flip, a comms sequence, and a four-week support watch — the plan is drilled and the rollback is real.",
    considerations: [
      "Migration tooling shipped and tested",
      "Per-account rollback for four weeks",
      "Comms sequence drafted and reviewed",
    ],
    notes:
      "Sequencing detail: flip cohorts weekly rather than all-at-once; support load stays inside current capacity in every modeled wave.",
  },
  mistral: {
    position: "against",
    confidence: 0.77,
    minutesToDecision: 120,
    summary:
      "Two accessibility complaints resolved in beta means the surface was found wanting under light load; forcing the entire base through it in August, our lowest-staffed month, is sequencing risk stacked on compliance risk.",
    considerations: [
      "Accessibility surface tested only by beta load",
      "August is the support team's thinnest month",
      "Forced migration spikes are well documented",
    ],
    notes:
      "Dissent is against the date, not the direction. Move the flip to mid-September with an accessibility audit gate and this vote flips with it.",
  },
};

/**
 * Canned Full Deliberation transcript for the active query. Sequenced,
 * attributed, threaded via respondsTo. Timestamps are authored constants.
 */
export const ACTIVE_DEBATE: readonly DebateTurn[] = [
  {
    id: "t-012-01",
    queryId: "q-2026-012",
    brainId: "gemini",
    sequence: 1,
    respondsTo: null,
    content:
      "Opening with the numbers: dual-UI maintenance consumes 20% of frontend capacity — the largest recoverable line on the budget. Beta shows task completion up 14%, support tickets flat. Every metric we pre-registered for this decision has cleared its threshold.",
    timestamp: "2026-07-29T09:02:00Z",
  },
  {
    id: "t-012-02",
    queryId: "q-2026-012",
    brainId: "perplexity",
    sequence: 2,
    respondsTo: "t-012-01",
    content:
      "Those thresholds were measured on volunteers. The 38% who opted in are the users predisposed to like the rebuild; the 62% who didn't are the population we're about to force. Ledger's metrics are real but they describe the wrong cohort.",
    timestamp: "2026-07-29T09:04:00Z",
  },
  {
    id: "t-012-03",
    queryId: "q-2026-012",
    brainId: "chatgpt",
    sequence: 3,
    respondsTo: "t-012-02",
    content:
      "Velocity's selection-bias point is fair and answerable: the rollout plan flips cohorts weekly, not all at once. The first non-adopter wave IS the experiment Velocity wants — with per-account rollback live for four weeks. We can have the evidence and the sunset.",
    timestamp: "2026-07-29T09:06:00Z",
  },
  {
    id: "t-012-04",
    queryId: "q-2026-012",
    brainId: "mistral",
    sequence: 4,
    respondsTo: "t-012-03",
    content:
      "Forge's waves solve load, not liability. Two accessibility complaints surfaced under beta traffic — light, friendly traffic. WCAG exposure scales with the full base, and August is our thinnest support month. Why is the date August and not mid-September behind an accessibility audit?",
    timestamp: "2026-07-29T09:09:00Z",
  },
  {
    id: "t-012-05",
    queryId: "q-2026-012",
    brainId: "claude",
    sequence: 5,
    respondsTo: "t-012-04",
    content:
      "Sentinel's audit gate deserves a direct answer rather than a schedule defense. The principled case for sunset stands regardless of month: an indefinitely maintained legacy UI is a slow broken promise — it decays while appearing supported. But the promise argument cuts for Sentinel too: shipping an unaudited surface to users who didn't choose it is its own broken promise. I'd accept the audit as a gate, not a delay.",
    timestamp: "2026-07-29T09:12:00Z",
  },
  {
    id: "t-012-06",
    queryId: "q-2026-012",
    brainId: "grok",
    sequence: 6,
    respondsTo: "t-012-01",
    content:
      "Back up. Everyone accepted Ledger's framing that 20% capacity is 'recoverable.' Recovered for what? Nobody has named what that fifth of the team does after August. If the answer is 'more roadmap,' the sunset is a reorganization wearing a product decision's clothes — argue it as one.",
    timestamp: "2026-07-29T09:15:00Z",
  },
  {
    id: "t-012-07",
    queryId: "q-2026-012",
    brainId: "gemini",
    sequence: 7,
    respondsTo: "t-012-06",
    content:
      "Named, then: the recovered capacity is the difference between the Q4 analytics commitment shipping in Q4 or slipping to Q1. It's on the roadmap the board already approved — this decision funds an existing promise, it doesn't invent a new one.",
    timestamp: "2026-07-29T09:17:00Z",
  },
  {
    id: "t-012-08",
    queryId: "q-2026-012",
    brainId: "perplexity",
    sequence: 8,
    respondsTo: "t-012-03",
    content:
      "Accepting Forge's wave structure changes my calculus — one condition. The first wave must be a RANDOM slice of non-adopters, not the friendliest segment. If completion and support hold for two weeks in that wave, my objection dissolves with data instead of debate.",
    timestamp: "2026-07-29T09:20:00Z",
  },
  {
    id: "t-012-09",
    queryId: "q-2026-012",
    brainId: "chatgpt",
    sequence: 9,
    respondsTo: "t-012-08",
    content:
      "Accepted as specified: wave one becomes a randomized non-adopter cohort, instrumented for completion, support volume, and the two accessibility metrics Sentinel named. That's buildable into the flag logic this week without moving the August window.",
    timestamp: "2026-07-29T09:22:00Z",
  },
  {
    id: "t-012-10",
    queryId: "q-2026-012",
    brainId: "mistral",
    sequence: 10,
    respondsTo: "t-012-09",
    content:
      "Instrumentation is not an audit. I'm holding my against until the audit gate is scheduled — but noting for the tally: my objection now has a price, and the price is two weeks and an auditor's invoice. If the board buys it, the risk book on this decision closes clean.",
    timestamp: "2026-07-29T09:25:00Z",
  },
  {
    id: "t-012-11",
    queryId: "q-2026-012",
    brainId: "claude",
    sequence: 11,
    respondsTo: "t-012-10",
    content:
      "Then the synthesis on the table: August window holds, wave one randomized per Velocity, accessibility audit runs concurrent with waves one and two per Sentinel, and full sunset gates on both. That package keeps the commitment honest in both directions — to the users leaving the old UI and the ones receiving the new one.",
    timestamp: "2026-07-29T09:28:00Z",
  },
  {
    id: "t-012-12",
    queryId: "q-2026-012",
    brainId: "grok",
    sequence: 12,
    respondsTo: "t-012-11",
    content:
      "The synthesis is competent, which is why I'll spend my remaining time attacking its blind spot: everyone has argued cohorts and audits, and nobody has asked whether ANY user was promised the legacy UI in writing — an enterprise contract, an accessibility accommodation, a screenshot in a sales deck. Someone check before the flag flips. That's the kind of promise that sues.",
    timestamp: "2026-07-29T09:31:00Z",
  },
];
