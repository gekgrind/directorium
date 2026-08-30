import { Search } from "lucide-react";
import { monoFont } from "../fonts";
import { SESSION } from "@/lib/directorium/mock/dashboard";

/**
 * Dashboard command bar — Directorium branding, live session indicator,
 * central command/search field, and the Entrepreneuria OS user area.
 * Visual only for the marketing pass: the search field and buttons are
 * presentational (no backend wiring).
 */
export default function CommandBar() {
  return (
    <div className="flex h-16 items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#07182B]/80 px-4 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:gap-4 sm:px-5">
      {/* Brand */}
      <div className="flex min-w-0 items-center gap-3 pl-9 md:pl-0">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-teal-500 text-sm font-bold text-[#04222B] shadow-[0_0_24px_rgba(0,212,255,0.35)]"
        >
          D
        </div>
        <div className="hidden min-w-0 leading-tight sm:block">
          <p className="truncate text-[15px] font-semibold text-white">
            Directorium
          </p>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-cyan-300/70">
            AI Boardroom
          </p>
        </div>
      </div>

      {/* Live session indicator */}
      <div className="ml-2 hidden items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.04] py-1.5 pl-3 pr-3.5 lg:flex">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
        </span>
        <span className="text-xs font-medium text-white/75">Session live</span>
        <span
          className={`${monoFont.className} rounded-md bg-cyan-300/10 px-1.5 py-0.5 text-[11px] font-medium tracking-wide text-cyan-200`}
        >
          {SESSION.id}
        </span>
      </div>

      {/* Central command field */}
      <label className="mx-auto flex h-10 w-full max-w-xl items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3.5 transition focus-within:border-cyan-300/30 focus-within:bg-white/[0.06]">
        <span
          className={`${monoFont.className} hidden shrink-0 rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium tracking-widest text-white/50 sm:inline`}
        >
          CMD
        </span>
        <Search size={15} className="shrink-0 text-white/35" aria-hidden="true" />
        <input
          type="text"
          placeholder="Search board memory or ask a follow-up…"
          className="w-full bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none"
        />
      </label>

      {/* User area */}
      <div className="ml-auto flex shrink-0 items-center gap-3">
        <span className="hidden text-sm font-medium text-white/60 xl:inline">
          Entrepreneuria OS
        </span>
        <div
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-300/30 bg-gradient-to-br from-[#0E2C44] to-[#123A5C] text-xs font-semibold text-cyan-200"
        >
          AK
        </div>
      </div>
    </div>
  );
}
