"use client";

/**
 * Boardroom UI store — dependency-free external store.
 *
 * Why not a store library: zustand would need dependency approval and this
 * surface is small. The pattern below is the standard external-store shape —
 * `useSyncExternalStore` for React consumers, `boardStore.getState()` for
 * non-React consumers (the R3F `useFrame` loop reads state without
 * subscribing, avoiding re-render storms at 60fps).
 *
 * SELECTOR CONTRACT: selectors passed to `useBoardStore` MUST return a
 * primitive or a stored reference (state is never mutated, only replaced),
 * otherwise every store change re-renders the subscriber. Deriving new
 * objects belongs in the component, after selection.
 */

import { useSyncExternalStore } from "react";
import {
  BRAIN_IDS,
  type BrainId,
  type CoreVisualState,
  type NodeVisualState,
  type Vote,
} from "./board-types";
import { boardData } from "./board-data";

export type PanelTarget =
  | { kind: "brain"; brainId: BrainId }
  | { kind: "core" };

export type DeliberationCursor = {
  queryId: string;
  /** Index of the next debate turn to reveal. */
  turnIndex: number;
  playing: boolean;
};

export type BoardUiState = {
  /** Open panel target; null = scene at rest, all 12 columns. */
  selected: PanelTarget | null;
  /** Keyboard focus ring in the scene (Tab cycling), independent of selection. */
  focusedBrainId: BrainId | null;
  coreState: CoreVisualState;
  nodeStates: Readonly<Record<BrainId, NodeVisualState>>;
  activeQueryId: string | null;
  deliberation: DeliberationCursor | null;
  /** Monotonic counter: outbound core→brain dispatch flares (scene reads). */
  dispatchSeq: number;
  /** Monotonic counter: inbound vote absorptions (scene reads). */
  ingressSeq: number;
  reducedMotion: boolean;
};

// ─── Derivation ──────────────────────────────────────────────────────────────

/** Map one vote (or its absence) to the node's visual state. */
export const deriveNodeState = (
  vote: Vote | undefined,
  queryActive: boolean,
): NodeVisualState => {
  if (!vote) return queryActive ? "deliberating" : "idle";
  if (vote.dissentsFromMajority && vote.position !== "abstain") {
    return "dissenting";
  }
  switch (vote.position) {
    case "for":
      return "voted-for";
    case "against":
      return "voted-against";
    case "abstain":
      return "abstained";
  }
};

const deriveInitialState = (): BoardUiState => {
  const active = boardData.getActiveQuery();
  const votes = active ? boardData.getVotes(active.id) : [];
  const byBrain = new Map(votes.map((v) => [v.brainId, v]));

  const nodeStates = {} as Record<BrainId, NodeVisualState>;
  for (const id of BRAIN_IDS) {
    nodeStates[id] = deriveNodeState(byBrain.get(id), active !== null);
  }

  const coreState: CoreVisualState = active
    ? votes.length > 0
      ? "tallying"
      : "deliberating"
    : "idle";

  return {
    selected: null,
    focusedBrainId: null,
    coreState,
    nodeStates,
    activeQueryId: active?.id ?? null,
    deliberation: null,
    dispatchSeq: 0,
    ingressSeq: 0,
    reducedMotion: false,
  };
};

// ─── Store core ──────────────────────────────────────────────────────────────

type Listener = () => void;

const createBoardStore = () => {
  let state: BoardUiState = deriveInitialState();
  const listeners = new Set<Listener>();

  const getState = (): BoardUiState => state;

  const setState = (patch: Partial<BoardUiState>): void => {
    state = { ...state, ...patch };
    for (const l of listeners) l();
  };

  const subscribe = (listener: Listener): (() => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  return { getState, setState, subscribe };
};

export const boardStore = createBoardStore();

// ─── Actions ─────────────────────────────────────────────────────────────────

export const boardActions = {
  selectBrain(brainId: BrainId): void {
    boardStore.setState({ selected: { kind: "brain", brainId } });
  },

  selectCore(): void {
    boardStore.setState({ selected: { kind: "core" } });
  },

  clearSelection(): void {
    boardStore.setState({ selected: null });
  },

  focusBrain(brainId: BrainId | null): void {
    boardStore.setState({ focusedBrainId: brainId });
  },

  setCoreState(coreState: CoreVisualState): void {
    boardStore.setState({ coreState });
  },

  setNodeState(brainId: BrainId, nodeState: NodeVisualState): void {
    const prev = boardStore.getState().nodeStates;
    boardStore.setState({ nodeStates: { ...prev, [brainId]: nodeState } });
  },

  setReducedMotion(reducedMotion: boolean): void {
    boardStore.setState({ reducedMotion });
  },

  /** Core dispatches a query outbound — scene fires a dispatch flare. */
  markDispatch(): void {
    const s = boardStore.getState();
    boardStore.setState({
      dispatchSeq: s.dispatchSeq + 1,
      coreState: "deliberating",
    });
  },

  /**
   * A vote lands: node takes its voted state, core absorbs the pulse and
   * moves to tallying. `ingressSeq` is the scene's trigger to animate.
   */
  ingestVote(brainId: BrainId, nodeState: NodeVisualState): void {
    const s = boardStore.getState();
    boardStore.setState({
      nodeStates: { ...s.nodeStates, [brainId]: nodeState },
      ingressSeq: s.ingressSeq + 1,
      coreState: "tallying",
    });
  },

  beginDeliberation(queryId: string): void {
    boardStore.setState({
      deliberation: { queryId, turnIndex: 0, playing: true },
      coreState: "deliberating",
    });
  },

  advanceDebateTurn(): void {
    const d = boardStore.getState().deliberation;
    if (!d) return;
    boardStore.setState({
      deliberation: { ...d, turnIndex: d.turnIndex + 1 },
    });
  },

  endDeliberation(): void {
    const d = boardStore.getState().deliberation;
    if (!d) return;
    boardStore.setState({
      deliberation: { ...d, playing: false },
      coreState: "verdict",
    });
  },
};

// ─── React binding ───────────────────────────────────────────────────────────

/**
 * Subscribe to a slice of the board state. See SELECTOR CONTRACT above:
 * return primitives or stored references only.
 */
export function useBoardStore<T>(selector: (state: BoardUiState) => T): T {
  return useSyncExternalStore(
    boardStore.subscribe,
    () => selector(boardStore.getState()),
    () => selector(boardStore.getState()),
  );
}
