import { IDENTITY } from "@/lib/directorium/tokens";

export type BoardMemberSplineName =
  | "claude"
  | "gemini"
  | "perplexity"
  | "chatgpt"
  | "mistral"
  | "grok";

export type BoardMember = {
  splineName: BoardMemberSplineName;
  persona: string;
  model: string;
  role: string;
  accent: string;
};

// Identity hues live in lib/directorium/tokens.ts (violet→indigo→steel arc).
// Cyan/coral/gold/volt are reserved for vote semantics and time — never identity.
export const BOARD_MEMBERS: Record<BoardMemberSplineName, BoardMember> = {
  claude: {
    splineName: "claude",
    persona: "Axiom",
    model: "Claude",
    role: "Principle / reasoning",
    accent: IDENTITY.claude,
  },
  gemini: {
    splineName: "gemini",
    persona: "Ledger",
    model: "Gemini",
    role: "Data / analysis",
    accent: IDENTITY.gemini,
  },
  perplexity: {
    splineName: "perplexity",
    persona: "Velocity",
    model: "Perplexity",
    role: "Research / live information",
    accent: IDENTITY.perplexity,
  },
  chatgpt: {
    splineName: "chatgpt",
    persona: "Forge",
    model: "OpenAI",
    role: "Build / execution",
    accent: IDENTITY.chatgpt,
  },
  mistral: {
    splineName: "mistral",
    persona: "Sentinel",
    model: "Mistral",
    role: "Risk / guardrails",
    accent: IDENTITY.mistral,
  },
  grok: {
    splineName: "grok",
    persona: "Paradox",
    model: "Grok",
    role: "Contrarian / devil's advocate",
    accent: IDENTITY.grok,
  },
};

export const BOARD_MEMBER_NAMES = Object.keys(
  BOARD_MEMBERS,
) as BoardMemberSplineName[];

export const isBoardMemberName = (
  name: string | undefined | null,
): name is BoardMemberSplineName =>
  !!name && (BOARD_MEMBER_NAMES as string[]).includes(name);
