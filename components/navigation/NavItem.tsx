"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";

/**
 * Rail/expanded visibility helpers.
 *
 * The sidebar renders as an icon rail when the user has collapsed it
 * (data-pref="collapsed"), or when they have expressed no preference
 * (data-pref="auto") below 1280px. Both conditions are pure CSS on the
 * server-rendered attribute, so the correct state paints on the first frame
 * — no JS involved, and therefore no hydration flash.
 *
 * These must stay literal strings: Tailwind only emits classes it can find
 * verbatim in source, so they cannot be assembled at runtime.
 */
export const RAIL_ONLY =
  "group-data-[pref=expanded]/sb:hidden xl:group-data-[pref=auto]/sb:hidden";

export const EXPANDED_ONLY =
  "group-data-[pref=collapsed]/sb:hidden max-xl:group-data-[pref=auto]/sb:hidden";

/** Hides label text visually in the rail while keeping it as the accessible name. */
export const LABEL_RAIL_SR_ONLY =
  "group-data-[pref=collapsed]/sb:sr-only max-xl:group-data-[pref=auto]/sb:sr-only";

const ITEM_RAIL_LAYOUT =
  "group-data-[pref=collapsed]/sb:justify-center group-data-[pref=collapsed]/sb:px-0 max-xl:group-data-[pref=auto]/sb:justify-center max-xl:group-data-[pref=auto]/sb:px-0";

type NavItemProps = {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
};

export default function NavItem({
  href,
  label,
  icon: Icon,
  isActive,
}: NavItemProps) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`group/item relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-[var(--duration-micro)] ease-[var(--ease-entrance)] motion-reduce:transition-none ${ITEM_RAIL_LAYOUT} ${
        isActive
          ? "bg-cyan-300 text-[#061426] shadow-[0_0_30px_rgba(103,232,249,0.18)]"
          : "text-white/70 hover:bg-white/5 hover:text-white"
      }`}
    >
      <Icon size={18} aria-hidden="true" className="shrink-0" />

      {/* Accessible name in every mode; visible only when expanded. */}
      <span className={LABEL_RAIL_SR_ONLY}>{label}</span>

      {/* Visual affordance only — the link is already named by the span above. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 ${RAIL_ONLY}`}
      >
        <span className="block whitespace-nowrap rounded-lg border border-white/10 bg-[#0A1B2E]/95 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-opacity duration-[var(--duration-micro)] ease-[var(--ease-entrance)] group-hover/item:opacity-100 group-focus-visible/item:opacity-100 motion-reduce:transition-none">
          {label}
        </span>
      </span>
    </Link>
  );
}
