"use client";

import { useCallback, useMemo, useState } from "react";
import HiveScene from "@/components/directorium/HiveScene";
import BoardMemberPanel from "@/components/directorium/BoardMemberPanel";
import {
  BOARD_MEMBERS,
  type BoardMemberSplineName,
} from "@/components/directorium/board-members";
import type { MemberActivity } from "@/components/directorium/NeuralPathways";
import { useBoardMemberOutput } from "@/lib/directorium/use-board-member-output";

export default function DirectoriumDashboardPage() {
  const [activeMember, setActiveMember] =
    useState<BoardMemberSplineName | null>(null);

  const handleMemberClick = useCallback((name: BoardMemberSplineName) => {
    setActiveMember(name);
  }, []);

  const handleDeselect = useCallback(() => {
    setActiveMember(null);
  }, []);

  const member = activeMember ? BOARD_MEMBERS[activeMember] : null;
  const output = useBoardMemberOutput(activeMember);

  // Live-session pathway activity: a member generating output pulses hard.
  const memberActivity = useMemo<MemberActivity>(
    () =>
      activeMember && output.status === "loading"
        ? { [activeMember]: 1 }
        : {},
    [activeMember, output.status],
  );

  return (
    // Fills the shell's content region exactly: no rounding, no border, and
    // no height arithmetic that could drift when the header or padding
    // changes. Letterboxing inside the canvas is scene-authored framing and
    // is addressed when the scene is rebuilt.
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "var(--scene-backdrop)" }}
    >
      <HiveScene
        activeMember={activeMember}
        memberActivity={memberActivity}
        onMemberClick={handleMemberClick}
        onDeselect={handleDeselect}
      />

      {member && (
        // Bottom-left: the floating header now occupies the top-left corner.
        <div className="pointer-events-none absolute bottom-4 left-4 z-30 rounded-full border border-cyan-300/30 bg-[#0A1B2E]/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-200 backdrop-blur-md">
          Selected: {member.persona}
        </div>
      )}

      <BoardMemberPanel member={member} output={output} onClose={handleDeselect} />
    </div>
  );
}
