import { displayFont, monoFont } from "../fonts";
import {
  ACTION_PLAN,
  BOARD_CALLS,
  BOARD_INTELLIGENCE,
} from "@/lib/directorium/mock/dashboard";

/**
 * Lower dashboard row — execution intelligence: the 72-hour action plan,
 * recent decision history, and the Board Intelligence signal chart.
 */
export default function LowerPanels() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <ActionPlan />
      <RecentBoardCalls />
      <BoardIntelligence />
    </div>
  );
}

function PanelShell({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#081A2E]/70 p-6 backdrop-blur-sm">
      <p
        className={`${monoFont.className} text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300/70`}
      >
        {kicker}
      </p>
      <h3
        className={`${displayFont.className} mt-2 text-[24px] font-semibold leading-tight text-white`}
      >
        {title}
      </h3>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ActionPlan() {
  return (
    <PanelShell kicker={ACTION_PLAN.kicker} title={ACTION_PLAN.title}>
      <ol className="space-y-2.5">
        {ACTION_PLAN.items.map((item, i) => (
          <li
            key={item}
            className="flex items-center gap-4 rounded-lg border border-white/[0.05] bg-white/[0.02] px-4 py-3"
          >
            <span
              className={`${monoFont.className} shrink-0 text-xs font-medium text-cyan-300/80`}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-[13px] leading-snug text-white/75">
              {item}
            </span>
          </li>
        ))}
      </ol>
    </PanelShell>
  );
}

function RecentBoardCalls() {
  return (
    <PanelShell kicker={BOARD_CALLS.kicker} title={BOARD_CALLS.title}>
      <ul className="space-y-2.5">
        {BOARD_CALLS.items.map((call) => (
          <li
            key={call.title}
            className="rounded-lg border border-white/[0.05] bg-white/[0.02] px-4 py-3"
          >
            <p
              className={`${monoFont.className} text-[10px] font-medium uppercase tracking-[0.2em]`}
              style={{ color: call.tone }}
            >
              {call.outcome}
            </p>
            <p className="mt-1 text-sm font-medium text-white/85">
              {call.title}
            </p>
            <p className="mt-0.5 text-xs text-white/40">
              {call.confidence}% confidence
            </p>
          </li>
        ))}
      </ul>
    </PanelShell>
  );
}

function BoardIntelligence() {
  const series = BOARD_INTELLIGENCE.series;
  return (
    <PanelShell kicker={BOARD_INTELLIGENCE.kicker} title={BOARD_INTELLIGENCE.title}>
      <div className="rounded-lg border border-white/[0.05] bg-white/[0.02] px-4 pb-3 pt-5">
        <svg
          viewBox="0 0 280 110"
          className="h-28 w-full"
          role="img"
          aria-label="Opportunity signal trend, rising over the last seven readings"
        >
          <defs>
            <linearGradient id="bi-bar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7DF9FF" />
              <stop offset="100%" stopColor="#0891B2" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1="0"
              x2="280"
              y1={100 * f}
              y2={100 * f}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
          ))}
          {series.map((v, i) => {
            const bw = 24;
            const gap = (280 - series.length * bw) / (series.length - 1);
            const x = i * (bw + gap);
            const h = v * 92;
            return (
              <rect
                key={i}
                x={x}
                y={100 - h}
                width={bw}
                height={h}
                rx="7"
                fill="url(#bi-bar)"
                opacity={0.35 + 0.65 * v}
                style={{ filter: "drop-shadow(0 0 6px rgba(0,212,255,0.35))" }}
              />
            );
          })}
          <line
            x1="0"
            x2="280"
            y1="100"
            y2="100"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
        </svg>
      </div>
      <div className="mt-3 flex items-center justify-between">
        {BOARD_INTELLIGENCE.footnotes.map((note) => (
          <p key={note.label} className="text-xs text-white/45">
            {note.label}:{" "}
            <span className={`${monoFont.className} text-cyan-200`}>
              {note.value}
            </span>
          </p>
        ))}
      </div>
    </PanelShell>
  );
}
