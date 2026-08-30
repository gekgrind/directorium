"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import Sidebar from "@/components/navigation/Sidebar";
import {
  SIDEBAR_COOKIE,
  SIDEBAR_COOKIE_MAX_AGE,
  type SidebarPref,
} from "@/lib/directorium/shell-prefs";

/**
 * Application shell: sidebar + floating header + content region.
 *
 * Placed under components/directorium/ because the Scoped Exception grants
 * that path by wildcard while components/navigation/ is granted file by
 * file. Moving it to navigation/ later is a one-line import change.
 *
 * Owns the cross-component shell state that the sidebar and header both
 * need: the collapse preference, the mobile drawer, body scroll lock, and
 * making the content region inert while the drawer is open.
 */

const EXPANDED_QUERY = "(min-width: 1280px)";
const MOBILE_QUERY = "(max-width: 767.98px)";

function getPageLabel(pathname: string) {
  if (pathname === "/") return "Boardroom";
  if (pathname === "/new-session") return "New Session";
  if (pathname === "/history") return "History";
  if (pathname === "/settings") return "Settings";
  if (pathname === "/profile") return "Profile";
  if (pathname === "/billing") return "Billing";
  if (pathname.startsWith("/session/")) return "Session Results";
  return "Directorium";
}

type AppShellProps = {
  sidebarPref: SidebarPref;
  children: ReactNode;
};

export default function AppShell({ sidebarPref, children }: AppShellProps) {
  const pathname = usePathname();
  const [pref, setPref] = useState<SidebarPref>(sidebarPref);
  const [autoCollapsed, setAutoCollapsed] = useState<boolean | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerTriggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);

  /**
   * Resolved collapse state. Null until mount while pref is "auto" — the
   * viewport is unknown on the server. Only ARIA and tooltips depend on it;
   * the visual state comes from CSS, so nothing flashes.
   */
  const collapsed: boolean | null =
    pref === "auto" ? autoCollapsed : pref === "collapsed";

  useEffect(() => {
    const mq = window.matchMedia(EXPANDED_QUERY);
    const sync = () => setAutoCollapsed(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /**
   * The drawer only exists below 768px. Growing past that breakpoint hides
   * it via CSS, so without this the content region would stay `inert` with
   * no visible control left to dismiss it.
   */
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const sync = () => {
      if (!mq.matches) setDrawerOpen(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const closeDrawer = useCallback(() => {
    restoreFocusRef.current = true;
    setDrawerOpen(false);
  }, []);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);

  const toggleSidebar = useCallback(() => {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      setDrawerOpen((open) => {
        if (open) restoreFocusRef.current = true;
        return !open;
      });
      return;
    }
    const next: SidebarPref = collapsed ? "expanded" : "collapsed";
    setPref(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}; SameSite=Lax`;
  }, [collapsed]);

  // Cmd/Ctrl+B, ignored while typing so it does not steal the bold shortcut.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "b" && event.key !== "B") return;
      if (!event.metaKey && !event.ctrlKey) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
      }
      event.preventDefault();
      toggleSidebar();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggleSidebar]);

  // Body scroll lock while the drawer owns the screen.
  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  // Return focus to the trigger after the drawer closes.
  useEffect(() => {
    if (drawerOpen || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    drawerTriggerRef.current?.focus();
  }, [drawerOpen]);

  // Route changes close the drawer; the destination should not render behind
  // it. Adjusted during render rather than in an effect so the drawer never
  // paints over the new page for a frame.
  // Focus is deliberately not returned to the trigger here: the page itself
  // changed, so the user's context moved with it. Explicit closes (Esc,
  // scrim, close button) do restore focus.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setDrawerOpen(false);
  }

  /**
   * The dashboard route owns the full viewport: it renders its own command
   * bar (per the reference layout), so the shell's sidebar and floating
   * header step aside. The mobile drawer stays available via a floating
   * trigger below 768px.
   */
  const isDashboard = pathname === "/";
  const pageLabel = getPageLabel(pathname);

  return (
    <div className="relative z-10 flex h-dvh">
      <Sidebar
        pref={pref}
        collapsed={collapsed}
        pathname={pathname}
        drawerOpen={drawerOpen}
        onToggle={toggleSidebar}
        onCloseDrawer={closeDrawer}
        drawerOnly={isDashboard}
      />

      <div
        inert={drawerOpen}
        className="relative flex min-w-0 flex-1 flex-col"
      >
        {isDashboard ? (
          <button
            ref={drawerTriggerRef}
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            className="fixed left-4 top-[22px] z-40 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#07182B]/90 text-white/80 backdrop-blur-xl transition duration-[var(--duration-micro)] ease-[var(--ease-entrance)] hover:border-cyan-300/30 hover:text-white motion-reduce:transition-none md:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        ) : (
          <header className="relative z-30 flex h-16 shrink-0 items-center gap-3 border-b border-white/[0.08] bg-[var(--surface-header)] px-4 backdrop-blur-xl sm:px-6">
            <button
              ref={drawerTriggerRef}
              type="button"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition duration-[var(--duration-micro)] ease-[var(--ease-entrance)] hover:border-cyan-300/30 hover:bg-white/10 hover:text-white motion-reduce:transition-none md:hidden"
            >
              <Menu size={18} aria-hidden="true" />
            </button>

            <p className="pointer-events-none truncate text-sm text-white/65">
              Directorium /{" "}
              <span className="font-medium text-cyan-300">{pageLabel}</span>
            </p>
          </header>
        )}

        <main
          className={
            isDashboard
              ? "relative flex-1 overflow-y-auto"
              : "relative flex-1 overflow-y-auto px-4 py-6 sm:px-6 md:px-10 md:py-10"
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
