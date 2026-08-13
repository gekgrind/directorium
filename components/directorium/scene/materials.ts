"use client";

import { Color } from "three";
import type { NodeVisualState } from "@/lib/directorium/board-types";
import { IDENTITY, SEMANTIC } from "@/lib/directorium/tokens";
import type { BrainId } from "@/lib/directorium/board-types";

/**
 * The glTF ships zero materials, so every surface is defined here.
 *
 * Colour discipline follows the token layer: identity hue carries *who*,
 * the reserved semantic colours carry *what they did*. A node that has not
 * voted shows only its identity hue; a node that has voted takes the vote
 * colour, so a glance across the dial reads the tally without text.
 */

export type NodeAppearance = {
  /** Emissive tint for the brain shell and its swirl. */
  emissive: Color;
  /** HDR emissive strength; above ~1.0 it starts catching bloom. */
  emissiveIntensity: number;
  /** Breathing rate in Hz. 0 means a still node. */
  pulseHz: number;
  /** Extra emissive added at the peak of the pulse. */
  pulseDepth: number;
  /** De-emphasis multiplier applied when another node is selected. */
  baseOpacity: number;
};

const c = (hex: string) => new Color(hex);

export function appearanceFor(
  id: BrainId,
  state: NodeVisualState,
): NodeAppearance {
  const identity = c(IDENTITY[id]);

  switch (state) {
    case "idle":
      return {
        emissive: identity,
        emissiveIntensity: 0.55,
        pulseHz: 0.18,
        pulseDepth: 0.1,
        baseOpacity: 1,
      };
    case "deliberating":
      // Visibly working: faster, deeper breathing, still identity-hued
      // because no position has been taken yet.
      return {
        emissive: identity,
        emissiveIntensity: 1.05,
        pulseHz: 1.2,
        pulseDepth: 0.55,
        baseOpacity: 1,
      };
    case "voted-for":
      return {
        emissive: c(SEMANTIC.voteFor),
        emissiveIntensity: 1.5,
        pulseHz: 0.3,
        pulseDepth: 0.14,
        baseOpacity: 1,
      };
    case "voted-against":
      return {
        emissive: c(SEMANTIC.voteAgainst),
        emissiveIntensity: 1.5,
        pulseHz: 0.3,
        pulseDepth: 0.14,
        baseOpacity: 1,
      };
    case "abstained":
      return {
        emissive: c(SEMANTIC.voteAbstain),
        emissiveIntensity: 0.9,
        pulseHz: 0.22,
        pulseDepth: 0.08,
        baseOpacity: 1,
      };
    case "dissenting":
      // Against the emerging majority: coral, and never quite settled.
      return {
        emissive: c(SEMANTIC.voteAgainst),
        emissiveIntensity: 1.9,
        pulseHz: 0.75,
        pulseDepth: 0.45,
        baseOpacity: 1,
      };
  }
}

/** Base surface colour of the brain shell, before emissive. */
export const BRAIN_BASE = new Color("#0a1120");
/** Plinth and station surfaces — deliberately inert so nodes read louder. */
export const STRUCTURE_BASE = new Color("#0b1626");
