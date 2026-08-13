/**
 * Boardroom dial geometry.
 *
 * Authored positions are the world positions of each member's "Model" node
 * in public/models/boardroom.gltf, measured from the file rather than
 * transcribed. Two properties of the authored layout matter:
 *
 *   - radii span 2.193 to 2.836 (a 29.3% spread)
 *   - angular gaps span 55.7deg to 66.9deg
 *   - Forge sits at z 1.200 while the other five sit at z 2.189
 *
 * Under the source scene's ORTHOGRAPHIC camera none of that was visible:
 * distance does not affect apparent size, so an irregular ring read as a
 * clean ring. Phase 3 moves to a perspective camera, where the same spread
 * makes seats render at visibly different sizes and makes the ring wobble
 * asymmetrically under parallax — encoding nothing, while competing with
 * the per-node state encoding that has to read instantly.
 *
 * REGULARIZE_DIAL therefore defaults to true: exact 60deg spacing at a
 * uniform radius and depth, preserving seat order and the dial's
 * orientation. Set it to false to restore the authored composition
 * verbatim; nothing else needs to change.
 */

import { BRAIN_IDS, type BrainId } from "./board-types";

export const REGULARIZE_DIAL = true;

export type DialSeat = {
  id: BrainId;
  position: readonly [number, number, number];
};

/** Measured from the glTF: world position of each member's Model node. */
export const AUTHORED_SEATS: Readonly<Record<BrainId, readonly [number, number, number]>> = {
  claude: [0.023, 2.621, 2.189],
  chatgpt: [2.358, 1.576, 1.2],
  grok: [2.135, -0.959, 2.189],
  gemini: [0.037, -2.193, 2.189],
  perplexity: [-2.125, -0.95, 2.189],
  mistral: [-2.084, 1.423, 2.189],
};

/** Depth shared by five of the six authored seats. */
const DIAL_Z = 2.189;

const polar = (p: readonly [number, number, number]) => ({
  radius: Math.hypot(p[0], p[1]),
  angle: Math.atan2(p[1], p[0]),
});

/**
 * Seat order counter-clockwise from the authored angles, so regularizing
 * redistributes members without reseating them.
 */
const SEAT_ORDER: readonly BrainId[] = [...BRAIN_IDS].sort(
  (a, b) => polar(AUTHORED_SEATS[a]).angle - polar(AUTHORED_SEATS[b]).angle,
);

/** Mean authored radius — keeps the regularized dial the same visual size. */
const MEAN_RADIUS =
  BRAIN_IDS.reduce((sum, id) => sum + polar(AUTHORED_SEATS[id]).radius, 0) /
  BRAIN_IDS.length;

/**
 * Anchor the regularized ring to Axiom's authored angle so the composition
 * keeps its original orientation rather than snapping to an arbitrary axis.
 */
const ANCHOR_ANGLE = polar(AUTHORED_SEATS.claude).angle;
const ANCHOR_INDEX = SEAT_ORDER.indexOf("claude");

const STEP = (Math.PI * 2) / BRAIN_IDS.length;

function regularizedSeat(id: BrainId): readonly [number, number, number] {
  const offset = SEAT_ORDER.indexOf(id) - ANCHOR_INDEX;
  const angle = ANCHOR_ANGLE + offset * STEP;
  return [
    Math.cos(angle) * MEAN_RADIUS,
    Math.sin(angle) * MEAN_RADIUS,
    DIAL_Z,
  ] as const;
}

export const SEATS: readonly DialSeat[] = BRAIN_IDS.map((id) => ({
  id,
  position: REGULARIZE_DIAL ? regularizedSeat(id) : AUTHORED_SEATS[id],
}));

export const SEAT_BY_ID: Readonly<Record<BrainId, DialSeat>> = Object.fromEntries(
  SEATS.map((s) => [s.id, s]),
) as Record<BrainId, DialSeat>;

/** Centre of the dial. The Core is built from scratch here in phase 4. */
export const CORE_POSITION: readonly [number, number, number] = [0, 0, DIAL_Z];

export const DIAL_RADIUS = MEAN_RADIUS;
