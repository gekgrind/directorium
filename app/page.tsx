"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import BoardMemberPanel from "@/components/directorium/BoardMemberPanel";
import {
  BOARD_MEMBERS,
  type BoardMemberSplineName,
} from "@/components/directorium/board-members";
import { useBoardMemberOutput } from "@/lib/directorium/use-board-member-output";

// WebGL has no server render, and keeping the scene out of the initial
// chunk holds First Load JS to the shell.
const BoardroomCanvas = dynamic(
  () => import("@/components/directorium/BoardroomCanvas"),
  { ssr: false, loading: () => <SceneSkeleton /> },
);

export default function DirectoriumDashboardPage() {
  const [activeMember, setActiveMember] =
    useState<BoardMemberSplineName | null>(null);

  const handleDeselect = useCallback(() => {
    setActiveMember(null);
  }, []);

  const member = activeMember ? BOARD_MEMBERS[activeMember] : null;
  const output = useBoardMemberOutput(activeMember);

  return (
    // Fills the shell's content region exactly: no rounding, no border, and
    // no height arithmetic that could drift when the header or padding
    // changes. Letterboxing inside the canvas is scene-authored framing and
    // is addressed when the scene is rebuilt.
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "var(--scene-backdrop)" }}
    >
      <BoardroomCanvas />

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

function SceneSkeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 animate-ping rounded-full border border-cyan-300/30 motion-reduce:animate-none" />
          <div className="absolute inset-2 rounded-full border border-cyan-300/50" />
          <div className="absolute inset-5 rounded-full bg-cyan-300/40 blur-sm" />
        </div>
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-cyan-300/80">
          Convening the board
        </p>
      </div>
    </div>
  );
}
