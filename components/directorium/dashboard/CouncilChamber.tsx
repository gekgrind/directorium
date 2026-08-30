import { displayFont, monoFont } from "../fonts";
import AIBoardroom from "../boardroom/AIBoardroom";
import { CHAMBER, TELEMETRY } from "@/lib/directorium/mock/dashboard";

/**
 * Center column — the Strategic Council Chamber. The supplied AI Boardroom
 * scene is the visual centerpiece of the whole dashboard: it owns the
 * largest, brightest region; everything around it stays restrained.
 * Decision telemetry sits beneath the chamber as compact readouts.
 */
export default function CouncilChamber({ className }: { className?: string }) {
  return (
    <div className={`flex min-w-0 flex-col ${className ?? ""}`}>
      <section
        className="relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#050B16]"
        aria-label="Strategic Council Chamber"
      >
        {/* Heading + confidence */}
        <div className="relative z-10 flex items-start justify-between gap-6 px-6 pt-6 sm:px-7">
          <div className="min-w-0">
            <p
              className={`${monoFont.className} text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300/70`}
            >
              {CHAMBER.kicker}
            </p>
            <h2
              className={`${displayFont.className} mt-2 max-w-xl text-[26px] font-semibold leading-[1.15] text-white sm:text-[30px]`}
            >
              {CHAMBER.headline}
            </h2>
          </div>
          <ConfidenceRing value={CHAMBER.confidence} />
        </div>

        {/* The boardroom itself */}
        <div className="relative min-h-[420px] flex-1 xl:min-h-[600px]">
          <AIBoardroom />
          {/* Edge dissolve: the panel melts into the scene, no hard frame. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#050B16] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#050B16] to-transparent"
          />
        </div>
      </section>

      {/* Decision telemetry */}
      <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {TELEMETRY.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-white/[0.07] bg-[#081A2E]/70 px-4 py-3.5 backdrop-blur-sm"
          >
            <p
              className={`${monoFont.className} text-[10px] font-medium uppercase tracking-[0.18em] text-white/45`}
            >
              {metric.label}
            </p>
            <p className="mt-1.5 text-[22px] font-semibold leading-none text-cyan-200">
              {metric.value}
            </p>
            <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${metric.bar * 100}%`,
                  background: metric.tone,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConfidenceRing({ value }: { value: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative hidden h-[72px] w-[72px] shrink-0 sm:block">
      <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90">
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="4"
        />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="#00D4FF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          style={{ filter: "drop-shadow(0 0 6px rgba(0,212,255,0.5))" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-lg font-semibold text-white">{value}</span>
        <span
          className={`${monoFont.className} mt-1 text-[6px] uppercase tracking-[0.1em] text-cyan-300/70`}
        >
          Confidence
        </span>
      </div>
    </div>
  );
}
