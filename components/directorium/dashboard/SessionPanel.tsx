import { Check } from "lucide-react";
import { displayFont, monoFont } from "../fonts";
import { SESSION } from "@/lib/directorium/mock/dashboard";

/** Left column — the board session currently being deliberated. */
export default function SessionPanel({ className }: { className?: string }) {
  return (
    <section
      className={`flex flex-col rounded-2xl border border-white/[0.07] bg-[#081A2E]/70 p-6 backdrop-blur-sm ${className ?? ""}`}
      aria-label="Current board session"
    >
      <p
        className={`${monoFont.className} text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300/70`}
      >
        {SESSION.kicker}
      </p>
      <h2
        className={`${displayFont.className} mt-3 text-[34px] font-semibold leading-[1.08] text-white`}
      >
        {SESSION.title}
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-white/60">
        {SESSION.context}
      </p>

      <div className="mt-6 rounded-xl border border-cyan-300/[0.12] bg-cyan-300/[0.04] p-4">
        <p
          className={`${monoFont.className} text-[10px] font-medium uppercase tracking-[0.22em] text-cyan-300/80`}
        >
          Founder Question
        </p>
        <p className="mt-2 text-sm font-medium leading-relaxed text-white/85">
          {SESSION.founderQuestion}
        </p>
      </div>

      <ol className="mt-auto space-y-4 pt-8">
        {SESSION.progress.map((step) => (
          <li key={step.label} className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                step.done
                  ? "border-cyan-300 bg-cyan-300 text-[#04222B]"
                  : "border-white/25 text-transparent"
              }`}
            >
              <Check size={10} strokeWidth={3.5} aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p
                className={`text-[13px] font-medium ${step.done ? "text-white/85" : "text-white/45"}`}
              >
                {step.label}
              </p>
              <p className="mt-0.5 text-xs text-white/40">{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
