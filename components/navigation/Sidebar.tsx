"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  History,
  LayoutDashboard,
  MessageSquarePlus,
  PanelLeft,
  X,
} from "lucide-react";
import NavItem, { EXPANDED_ONLY, RAIL_ONLY } from "./NavItem";
import UserMenu from "./UserMenu";
import type { SidebarPref } from "@/lib/directorium/shell-prefs";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/new-session", label: "New Session", icon: MessageSquarePlus },
  { href: "/history", label: "History", icon: History },
] as const;

/**
 * Widths come from the server-rendered `data-pref` attribute plus media
 * queries, never from JS state, so a collapsed rail is already collapsed on
 * the first painted frame:
 *   auto      -> rail at 768-1279px, expanded at >=1280px
 *   expanded  -> 16rem at every width >=768px
 *   collapsed -> 3rem at every width >=768px
 * Distinct specificity (attribute selectors outrank the plain width
 * utility) makes the intended rule win in all six combinations.
 *
 * The overrides carry no `md:` prefix because Tailwind emits nothing for
 * two stacked breakpoint variants. It is not needed: the aside is `hidden`
 * below 768px.
 */
const ASIDE_WIDTH =
  "md:w-64 max-xl:data-[pref=auto]:w-12 data-[pref=collapsed]:w-12";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

type SidebarProps = {
  pref: SidebarPref;
  /** Resolved collapse state; null until mount while pref is "auto". */
  collapsed: boolean | null;
  pathname: string;
  drawerOpen: boolean;
  onToggle: () => void;
  onCloseDrawer: () => void;
  /**
   * Dashboard route only: skip the desktop aside (the dashboard owns the
   * full viewport, per its reference layout) but keep the mobile drawer
   * so navigation stays reachable below 768px.
   */
  drawerOnly?: boolean;
};

export default function Sidebar({
  pref,
  collapsed,
  pathname,
  drawerOpen,
  onToggle,
  onCloseDrawer,
  drawerOnly = false,
}: SidebarProps) {
  return (
    <>
      {!drawerOnly && (
        <aside
          data-pref={pref}
          className={`group/sb hidden shrink-0 flex-col border-r border-white/10 bg-[#071a2d]/70 backdrop-blur-xl transition-[width] duration-[var(--duration-panel)] ease-[var(--ease-entrance)] motion-reduce:transition-none md:flex ${ASIDE_WIDTH}`}
        >
          <SidebarBody
            pathname={pathname}
            navId="sidebar-nav"
            navLabel="Main"
            collapsed={collapsed}
            onToggle={onToggle}
          />
        </aside>
      )}

      <MobileDrawer
        open={drawerOpen}
        pathname={pathname}
        onClose={onCloseDrawer}
      />
    </>
  );
}

/**
 * Shared between the desktop aside and the drawer. The drawer pins
 * data-pref="expanded" on its own group, so every rail rule resolves to the
 * expanded presentation there without a second code path.
 */
function SidebarBody({
  pathname,
  navId,
  navLabel,
  collapsed,
  onToggle,
  onClose,
}: {
  pathname: string;
  /** Unique per copy: both the aside and the drawer can be in the DOM at once. */
  navId: string;
  navLabel: string;
  collapsed?: boolean | null;
  onToggle?: () => void;
  onClose?: () => void;
}) {
  return (
    <>
      <div className="border-b border-white/10">
        <div className={`flex items-start justify-between px-6 py-6 ${EXPANDED_ONLY}`}>
          <Link href="/" className="block min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300/80">
              Directorium
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-white">Boardroom</h1>
            <p className="mt-2 text-sm leading-relaxed text-white/55">
              Your AI-powered Board of Directors
            </p>
          </Link>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="-mr-2 -mt-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition duration-[var(--duration-micro)] ease-[var(--ease-entrance)] hover:border-cyan-300/30 hover:text-cyan-200 motion-reduce:transition-none"
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className={`flex justify-center py-4 ${RAIL_ONLY}`}>
          <Link
            href="/"
            aria-label="Directorium — Boardroom home"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-300/10 text-xs font-semibold uppercase tracking-[0.1em] text-cyan-200 transition duration-[var(--duration-micro)] ease-[var(--ease-entrance)] hover:border-cyan-300/50 hover:bg-cyan-300/20 motion-reduce:transition-none"
          >
            D
          </Link>
        </div>
      </div>

      {/*
        Deliberately not a scroll container: `overflow-y-auto` would compute
        `overflow-x` to `auto` as well, clipping the rail tooltips that are
        positioned outside this element. Three fixed items cannot overflow.
      */}
      <nav
        id={navId}
        aria-label={navLabel}
        className="flex flex-1 flex-col gap-2 px-2 py-6 xl:px-4 group-data-[pref=expanded]/sb:px-4 group-data-[pref=collapsed]/sb:px-2"
      >
        {NAV_ITEMS.map((item) => (
          <NavItem
            key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
            isActive={pathname === item.href}
          />
        ))}
      </nav>

      <div className="mt-auto border-t border-white/10 p-3 group-data-[pref=collapsed]/sb:p-1 max-xl:group-data-[pref=auto]/sb:p-1">
        {onToggle && (
          <div className="mb-2 flex justify-center">
            <button
              type="button"
              onClick={onToggle}
              aria-controls="sidebar-nav"
              aria-expanded={collapsed === null ? undefined : !collapsed}
              aria-label={
                collapsed === null
                  ? "Toggle sidebar"
                  : collapsed
                    ? "Expand sidebar"
                    : "Collapse sidebar"
              }
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/60 transition duration-[var(--duration-micro)] ease-[var(--ease-entrance)] hover:border-cyan-300/30 hover:bg-white/10 hover:text-cyan-200 motion-reduce:transition-none"
            >
              <PanelLeft size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        <UserMenu />
      </div>
    </>
  );
}

function MobileDrawer({
  open,
  pathname,
  onClose,
}: {
  open: boolean;
  pathname: string;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;

    const focusables = () =>
      Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null,
      );

    focusables()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const list = focusables();
      if (list.length === 0) return;

      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && panel.contains(active);

      if (event.shiftKey && (!inside || active === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (!inside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Pointer-only dismissal. Keyboard users have Esc and the close button. */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-sm"
      />

      <aside
        ref={panelRef}
        data-pref="expanded"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className="group/sb absolute inset-y-0 left-0 flex w-72 flex-col border-r border-white/10 bg-[#071a2d]/95 backdrop-blur-xl"
      >
        <SidebarBody
          pathname={pathname}
          navId="drawer-nav"
          navLabel="Main"
          onClose={onClose}
        />
      </aside>
    </div>
  );
}
