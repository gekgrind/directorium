/**
 * Mock board roster. Personas and mandates follow the product spec;
 * temperament axes are authored to be visibly distinct on a radar chart.
 */

import type { Brain, BrainId } from "../board-types";

export const MOCK_BRAINS: Record<BrainId, Brain> = {
  claude: {
    id: "claude",
    persona: "Axiom",
    model: "Claude",
    charter:
      "Holds the board to first principles. Axiom's mandate is to strip a decision to the claims underneath it, test them against the company's stated values, and price the long-horizon and ethical risk the other seats discount. Axiom is slow on purpose.",
    focus: ["First principles", "Ethical reasoning", "Long-horizon risk"],
    temperament: {
      riskTolerance: 0.45,
      timeHorizon: 0.92,
      evidenceThreshold: 0.75,
      contrarianism: 0.4,
      decisiveness: 0.55,
    },
  },
  gemini: {
    id: "gemini",
    persona: "Ledger",
    model: "Gemini",
    charter:
      "Owns the numbers. Ledger's mandate is quantitative: unit economics, cash runway, sensitivity ranges, and what the model actually says versus what the room wants it to say. If the spreadsheet and the story disagree, Ledger sides with the spreadsheet.",
    focus: ["Quantitative analysis", "Financial modeling", "Unit economics"],
    temperament: {
      riskTolerance: 0.35,
      timeHorizon: 0.6,
      evidenceThreshold: 0.95,
      contrarianism: 0.3,
      decisiveness: 0.7,
    },
  },
  perplexity: {
    id: "perplexity",
    persona: "Velocity",
    model: "Perplexity",
    charter:
      "The board's eyes on the market. Velocity's mandate is current evidence: competitor moves, pricing pages as they exist today, hiring signals, and what changed since the last meeting. Velocity votes on what is verifiable now, not on last quarter's memory.",
    focus: ["Market intelligence", "Competitive research", "Current evidence"],
    temperament: {
      riskTolerance: 0.6,
      timeHorizon: 0.35,
      evidenceThreshold: 0.85,
      contrarianism: 0.35,
      decisiveness: 0.8,
    },
  },
  chatgpt: {
    id: "chatgpt",
    persona: "Forge",
    model: "OpenAI",
    charter:
      "Turns decisions into sequences. Forge's mandate is feasibility: who does the work, in what order, with what dependencies, and where it breaks. A plan the team cannot execute in the quarter it is promised is, to Forge, not a plan.",
    focus: ["Execution planning", "Operational sequencing", "Feasibility"],
    temperament: {
      riskTolerance: 0.55,
      timeHorizon: 0.45,
      evidenceThreshold: 0.6,
      contrarianism: 0.25,
      decisiveness: 0.9,
    },
  },
  mistral: {
    id: "mistral",
    persona: "Sentinel",
    model: "Mistral",
    charter:
      "Guards the downside. Sentinel's mandate is risk, compliance, security, and failure modes — the costs that appear only after a decision has shipped. Sentinel is paid to be the last voice saying no, and to say precisely why.",
    focus: ["Risk & compliance", "Security", "Failure modes"],
    temperament: {
      riskTolerance: 0.15,
      timeHorizon: 0.7,
      evidenceThreshold: 0.9,
      contrarianism: 0.5,
      decisiveness: 0.6,
    },
  },
  grok: {
    id: "grok",
    persona: "Paradox",
    model: "Grok",
    charter:
      "Breaks the consensus on contact. Paradox's mandate is the red team: invert the question, attack the assumption everyone stopped noticing, and force the board to defend the obvious answer before it is allowed to win. Agreement without friction is Paradox's failure state.",
    focus: ["Contrarian analysis", "Red-teaming", "Assumption breaking"],
    temperament: {
      riskTolerance: 0.8,
      timeHorizon: 0.55,
      evidenceThreshold: 0.45,
      contrarianism: 0.95,
      decisiveness: 0.75,
    },
  },
};
