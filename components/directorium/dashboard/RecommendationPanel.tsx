import { displayFont, monoFont } from "../fonts";
import { RECOMMENDATION } from "@/lib/directorium/mock/dashboard";

/** Right column — the outcome of the deliberation, scannable at a glance. */
export default function RecommendationPanel({
  className,
}: {
  className?: string;
}) {
  return (
    <section
      className={`flex flex-col rounded-2xl border border-white/[0.07] bg-[#081A2E]/70 p-6 backdrop-blur-sm ${className ?? ""}`}
      aria-label="Final recommendation"
    >
      <p
        className={`${monoFont.className} text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300/70`}
      >
        {RECOMMENDATION.kicker}
      </p>
      <h2
        className={`${displayFont.className} mt-3 text-[28px] font-semibold leading-[1.12] text-white`}
      >
        {RECOMMENDATION.title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-white/60">
        {RECOMMENDATION.summary}
      </p>

      {/* Risk level */}
      <div className="mt-6 flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3">
        <div>
          <p
            className={`${monoFont.className} text-[10px] font-medium uppercase tracking-[0.2em] text-white/45`}
          >
            Risk Level
          </p>
          <p className="mt-1 text-lg font-semibold text-amber-300">
            {RECOMMENDATION.riskLevel}
          </p>
        </div>
        <RiskGauge position={RECOMMENDATION.riskGauge} />
      </div>

      {/* Vote split */}
      <p
        className={`${monoFont.className} mt-6 text-[10px] font-medium uppercase tracking-[0.2em] text-white/45`}
      >
        Board Vote Split
      </p>
      <div className="mt-3 space-y-2.5">
        {RECOMMENDATION.voteSplit.map((vote) => (
          <div key={vote.label} className="flex items-center gap-3">
            <span className="w-[76px] shrink-0 text-xs font-medium text-white/60">
              {vote.label}
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(vote.count / 6) * 100}%`,
                  background: vote.tone,
                  minWidth: vote.count > 0 ? 6 : 0,
                }}
              />
            </div>
            <span
              className={`${monoFont.className} w-4 text-right text-xs text-white/70`}
            >
              {vote.count}
            </span>
          </div>
        ))}
      </div>

      {/* Decision facts */}
      <dl className="mt-auto pt-6">
        {[
          ["Timeline", RECOMMENDATION.timeline],
          ["Capital Impact", RECOMMENDATION.capitalImpact],
          ["Decision Mode", RECOMMENDATION.decisionMode],
        ].map(([term, value], i) => (
          <div
            key={term}
            className={`flex items-center justify-between py-3 ${i > 0 ? "border-t border-white/[0.06]" : "border-t border-white/[0.06]"}`}
          >
            <dt
              className={`${monoFont.className} text-[10px] font-medium uppercase tracking-[0.2em] text-white/45`}
            >
              {term}
            </dt>
            <dd className="text-[13px] font-medium text-white/85">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Semicircular risk gauge, green → amber → red, needle by 0–1 position. */
function RiskGauge({ position }: { position: number }) {
  const angle = 180 - position * 180;
  const rad = (angle * Math.PI) / 180;
  const x = 50 + 34 * Math.cos(rad);
  const y = 46 - 34 * Math.sin(rad);
  return (
    <svg viewBox="0 0 100 52" className="h-12 w-24" aria-hidden="true">
      <defs>
        <linearGradient id="risk-gauge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4DFFC3" />
          <stop offset="50%" stopColor="#FFC46B" />
          <stop offset="100%" stopColor="#FF6B6B" />
        </linearGradient>
      </defs>
      <path
        d="M 10 46 A 36 36 0 0 1 90 46"
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M 10 46 A 36 36 0 0 1 90 46"
        fill="none"
        stroke="url(#risk-gauge)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={`${position * 113} 113`}
      />
      <circle cx={x} cy={y} r="4" fill="#fff" />
    </svg>
  );
}
