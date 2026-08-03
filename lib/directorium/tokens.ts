/**
 * Boardroom design tokens — canonical JS mirror.
 *
 * CSS twin: the ":root" token block in `app/globals.css`. The two files
 * MUST stay in sync; change values in both or in neither.
 *
 * Reservation rules (binding for all scene and panel code):
 * - SEMANTIC colours are reserved for vote state and interaction. No brain
 *   identity may use them or a near-neighbour hue.
 * - `temporal` (volt) is for countdowns, deadlines, and elapsed time ONLY.
 * - Identity hues stay subordinate in saturation to the semantic colours.
 *   Identity is carried primarily by geometry, secondarily by hue.
 */

import type { BoardMemberSplineName } from "@/components/directorium/board-members";

export const SEMANTIC = {
  /** Interactive affordance + FOR votes. */
  voteFor: "#00D4FF",
  /** Dissent + AGAINST votes. */
  voteAgainst: "#FF6B6B",
  /** ABSTAIN + quorum. */
  voteAbstain: "#FFD166",
  /** Temporal ONLY: countdowns, deadlines, elapsed time. Nowhere else. */
  temporal: "#DDFF00",
} as const;

/** Identity arc: violet → indigo → steel, differentiated by value/saturation. */
export const IDENTITY: Record<BoardMemberSplineName, string> = {
  claude: "#9B7BFF", // Axiom
  gemini: "#7A6BE8", // Ledger
  perplexity: "#5C6FD4", // Velocity
  chatgpt: "#4A73C4", // Forge
  mistral: "#3D6FA8", // Sentinel
  grok: "#6A5A9E", // Paradox
};

/**
 * Shell surfaces. The floating header carries a fill because it overlays a
 * live canvas — backdrop-blur alone cannot guarantee text contrast.
 */
export const SURFACES = {
  header: "rgb(7 26 45 / 0.72)",
  scrim: "rgb(2 6 13 / 0.7)",
} as const;

/** Motion tiers (ms). micro = hover, panel = panel/state, camera = camera. */
export const DURATIONS = {
  micro: 200,
  panel: 400,
  camera: 800,
} as const;

export const EASINGS = {
  /** Entrances. */
  entrance: [0.16, 1, 0.3, 1],
  /** Exits. Never linear except continuous loops. */
  exit: [0.7, 0, 0.84, 0],
  entranceCss: "cubic-bezier(0.16, 1, 0.3, 1)",
  exitCss: "cubic-bezier(0.7, 0, 0.84, 0)",
} as const;
