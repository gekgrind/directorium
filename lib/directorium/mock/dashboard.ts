/**
 * Screenshot-grade mock content for the dashboard (route `/`).
 *
 * Static by design for the marketing pass — no backend wiring. The six
 * advisors correspond one-to-one with the six AI members rendered in the
 * AI Boardroom scene; each card carries its node's exact identity colour
 * so the eye can travel from a brain in the chamber to its reasoning.
 */

export const SESSION = {
  id: "DEC-0426",
  kicker: "Current Board Session",
  title: "Market Expansion Decision",
  context:
    "The founder is evaluating whether to enter the European mid-market segment before the enterprise sales motion reaches full maturity.",
  founderQuestion:
    "Should we launch Directorium in the UK and DACH markets this quarter, or consolidate the US founder segment for another 90 days?",
  progress: [
    { label: "Question received", detail: "09:14 AM", done: true },
    { label: "Board deliberation", detail: "6 members responded", done: true },
    { label: "Execution memo", detail: "Drafting next 24h plan", done: false },
  ],
} as const;

export const CHAMBER = {
  kicker: "Strategic Council Chamber",
  headline: "Six-member AI board has reached conditional approval",
  confidence: 86,
} as const;

export const TELEMETRY = [
  { label: "Opportunity Score", value: "91", bar: 0.91, tone: "#00D4FF" },
  {
    label: "Strategic Confidence",
    value: "86%",
    bar: 0.86,
    tone: "linear-gradient(90deg,#4DFFC3,#00D4FF)",
  },
  { label: "Capital Impact", value: "$420K", bar: 0.62, tone: "#FFC46B" },
  {
    label: "Complexity",
    value: "7.2",
    bar: 0.72,
    tone: "linear-gradient(90deg,#4DFFC3,#FFC46B,#FF6B6B)",
  },
] as const;

export const RECOMMENDATION = {
  kicker: "Final Recommendation",
  title: "Approve a controlled UK pilot",
  summary:
    "Proceed with a 45-day Founder Council beta in the UK while preserving sales capacity for the US market.",
  riskLevel: "Moderate",
  /** 0–1 position of the needle on the risk gauge. */
  riskGauge: 0.45,
  voteSplit: [
    { label: "Approve", count: 4, tone: "#00D4FF" },
    { label: "Revise", count: 1, tone: "#FFD166" },
    { label: "Needs Data", count: 1, tone: "#8FB8FF" },
    { label: "Reject", count: 0, tone: "#FF6B6B" },
  ],
  timeline: "45-day pilot",
  capitalImpact: "$420K max exposure",
  decisionMode: "Conditional approval",
} as const;

export type AdvisorVote = "Approve" | "Revise" | "Needs More Data";

export type Advisor = {
  /** Board member id — matches the node in the AI Boardroom scene. */
  id: "claude" | "grok" | "mistral" | "gemini" | "chatgpt" | "perplexity";
  persona: string;
  model: string;
  role: string;
  vote: AdvisorVote;
  confidence: number;
  position: string;
  concern: string;
  nextMove: string;
  /** Exact identity colour of this member's node in the scene. */
  accent: string;
};

export const ADVISORS: Advisor[] = [
  {
    id: "claude",
    persona: "Axiom",
    model: "Claude",
    role: "The Strategist",
    vote: "Approve",
    confidence: 92,
    position:
      "UK entry sharpens category leadership while keeping the strategic bet narrow.",
    concern: "Brand positioning may fragment.",
    nextMove: "Launch one flagship founder cohort.",
    accent: "#E8D63A",
  },
  {
    id: "chatgpt",
    persona: "Forge",
    model: "ChatGPT",
    role: "The Operator",
    vote: "Revise",
    confidence: 78,
    position:
      "Execution can work only if support, onboarding, and founder success stay centralized.",
    concern: "Team bandwidth is the gating constraint.",
    nextMove: "Assign one launch owner and freeze noncritical work.",
    accent: "#22D3EE",
  },
  {
    id: "gemini",
    persona: "Ledger",
    model: "Gemini",
    role: "The Financial Analyst",
    vote: "Approve",
    confidence: 84,
    position:
      "The upside justifies the spend if acquisition caps and payback checkpoints are enforced.",
    concern: "Paid demand could inflate CAC by 22%.",
    nextMove: "Set weekly burn limits and cohort payback targets.",
    accent: "#FF2E8A",
  },
  {
    id: "perplexity",
    persona: "Velocity",
    model: "Perplexity",
    role: "The Growth Advisor",
    vote: "Approve",
    confidence: 89,
    position:
      "Founder communities in London create a high-signal wedge for premium acquisition.",
    concern: "Partner channel quality is unproven.",
    nextMove: "Secure 3 operators as launch ambassadors.",
    accent: "#9B6CFF",
  },
  {
    id: "mistral",
    persona: "Sentinel",
    model: "Mistral",
    role: "The Risk Officer",
    vote: "Needs More Data",
    confidence: 71,
    position:
      "Regulatory and privacy messaging need validation before a broader European rollout.",
    concern: "Data residency objections may slow close rates.",
    nextMove: "Run legal review before DACH expansion.",
    accent: "#3E63E8",
  },
  {
    id: "grok",
    persona: "Paradox",
    model: "Grok",
    role: "The Customer Advocate",
    vote: "Approve",
    confidence: 88,
    position:
      "Customers will value regional context if the board outputs retain practical specificity.",
    concern: "Generic advice will weaken perceived premium value.",
    nextMove: "Add UK-specific decision templates.",
    accent: "#2FE6D0",
  },
];

export const ACTION_PLAN = {
  kicker: "Action Plan",
  title: "Next 72 hours",
  items: [
    "Lock the UK founder cohort thesis and acceptance criteria.",
    "Create capital guardrails: $140K/month cap, weekly CAC review.",
    "Ship localized onboarding prompts and board member context memory.",
    "Prepare go/no-go review for day 45 with US retention protection.",
  ],
} as const;

export const BOARD_CALLS = {
  kicker: "Decision History",
  title: "Recent board calls",
  items: [
    {
      outcome: "Approved",
      tone: "#2FE6D0",
      title: "Enterprise waitlist pricing",
      confidence: 93,
    },
    {
      outcome: "Revised",
      tone: "#FFD166",
      title: "Partner marketplace launch",
      confidence: 74,
    },
    {
      outcome: "Rejected",
      tone: "#FF6B6B",
      title: "Open community tier",
      confidence: 68,
    },
  ],
} as const;

export const BOARD_INTELLIGENCE = {
  kicker: "Operating Metrics",
  title: "Board Intelligence",
  /** Relative bar heights (0–1) for the opportunity signal, oldest → newest. */
  series: [0.42, 0.55, 0.47, 0.68, 0.82, 0.74, 0.9],
  footnotes: [
    { label: "Opportunity Score", value: "91" },
    { label: "Execution Complexity", value: "7.2" },
  ],
} as const;
