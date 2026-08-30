import { monoFont } from "../fonts";
import { ADVISORS, type Advisor } from "@/lib/directorium/mock/dashboard";

const VOTE_TONES: Record<Advisor["vote"], string> = {
  Approve: "#2FE6D0",
  Revise: "#FFD166",
  "Needs More Data": "#8FB8FF",
};

/**
 * The six advisor cards — one per AI member in the boardroom scene. Each
 * card proves the advisor reached an independent judgment: its own vote,
 * confidence, position, primary concern and recommended next move.
 */
export default function AdvisorCards() {
  return (
    <section aria-label="Board member positions">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6 xl:gap-3">
        {ADVISORS.map((advisor) => (
          <AdvisorCard key={advisor.id} advisor={advisor} />
        ))}
      </div>
    </section>
  );
}

function AdvisorCard({ advisor }: { advisor: Advisor }) {
  const voteTone = VOTE_TONES[advisor.vote];
  return (
    <article className="flex flex-col rounded-xl border border-white/[0.07] bg-[#081A2E]/70 p-4 backdrop-blur-sm">
      {/* Identity + confidence */}
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
          style={{
            color: advisor.accent,
            background: `${advisor.accent}1A`,
            border: `1px solid ${advisor.accent}40`,
            boxShadow: `0 0 14px ${advisor.accent}26`,
          }}
        >
          {advisor.persona[0]}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px] font-semibold text-white">
            {advisor.role}
          </p>
          <p className="mt-0.5 text-[11px] text-white/45">
            {advisor.persona} · {advisor.model}
          </p>
          <p className="mt-1 text-[11px] text-white/55">
            Vote:{" "}
            <span className="font-medium" style={{ color: voteTone }}>
              {advisor.vote}
            </span>
          </p>
        </div>
        <span
          className={`${monoFont.className} shrink-0 text-[13px] font-medium`}
          style={{ color: voteTone }}
        >
          {advisor.confidence}%
        </span>
      </div>

      {/* Position */}
      <p className="mt-3 text-[12.5px] leading-relaxed text-white/65">
        {advisor.position}
      </p>

      {/* Concern + next move */}
      <div className="mt-auto space-y-2.5 pt-3">
        <div className="flex items-start justify-between gap-3 border-t border-white/[0.06] pt-2.5">
          <span
            className={`${monoFont.className} shrink-0 pt-px text-[9px] font-medium uppercase tracking-[0.16em] text-white/40`}
          >
            Concern
          </span>
          <span className="text-right text-[11px] leading-snug text-white/60">
            {advisor.concern}
          </span>
        </div>
        <div className="flex items-start justify-between gap-3 border-t border-white/[0.06] pt-2.5">
          <span
            className={`${monoFont.className} shrink-0 pt-px text-[9px] font-medium uppercase tracking-[0.16em] text-white/40`}
          >
            Next Move
          </span>
          <span className="text-right text-[11px] leading-snug text-white/60">
            {advisor.nextMove}
          </span>
        </div>
      </div>
    </article>
  );
}
