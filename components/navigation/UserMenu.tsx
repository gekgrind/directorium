"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  ChevronUp,
  CreditCard,
  Lock,
  LogOut,
  Settings,
  Sparkles,
  User,
} from "lucide-react";
import { EXPANDED_ONLY } from "./NavItem";

type UserMenuProps = {
  mobile?: boolean;
};

type SessionUser = {
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
};

const CENTRAL_PASSWORD_URL = "https://entrepreneuria.io/settings/password";

/**
 * Collapsed (icon-rail) presentation. Driven entirely by the sidebar's
 * server-rendered `data-pref` attribute — the same mechanism NavItem uses —
 * so the compact form paints correctly on the first frame. Outside a
 * sidebar these selectors never match and the full-width form applies.
 * Session fetching and fallback identity are untouched.
 */
const TRIGGER_RAIL =
  "group-data-[pref=collapsed]/sb:h-10 group-data-[pref=collapsed]/sb:w-10 group-data-[pref=collapsed]/sb:justify-center group-data-[pref=collapsed]/sb:p-0 max-xl:group-data-[pref=auto]/sb:h-10 max-xl:group-data-[pref=auto]/sb:w-10 max-xl:group-data-[pref=auto]/sb:justify-center max-xl:group-data-[pref=auto]/sb:p-0";

const PANEL_RAIL =
  "group-data-[pref=collapsed]/sb:bottom-0 group-data-[pref=collapsed]/sb:left-full group-data-[pref=collapsed]/sb:ml-2 group-data-[pref=collapsed]/sb:w-80 max-xl:group-data-[pref=auto]/sb:bottom-0 max-xl:group-data-[pref=auto]/sb:left-full max-xl:group-data-[pref=auto]/sb:ml-2 max-xl:group-data-[pref=auto]/sb:w-80";

export default function UserMenu({ mobile = false }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const displayName = user?.name ?? user?.email?.split("@")[0] ?? "Misti";
  const displayEmail = user?.email ?? "founder@entrepreneuria.io";
  const compactDetail = user?.email ?? "Founder Pro";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });

        if (!response.ok) {
          return;
        }

        const payload = (await response.json()) as { user?: SessionUser | null };

        if (isMounted) {
          setUser(payload.user ?? null);
        }
      } catch {
        // Keep the existing static account fallback when the session endpoint is unavailable.
      }
    }

    void loadSession();

    return () => {
      isMounted = false;
    };
  }, []);

  function handleSignOut() {
    window.location.href = "/logout";
  }

  if (mobile) {
    return (
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/80 transition hover:border-cyan-300/30 hover:bg-white/10 hover:text-white"
          aria-label="Open user menu"
          aria-expanded={open}
        >
          <User size={18} />
        </button>

        {open && (
          <div className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-2xl border border-white/10 bg-[#0A1B2E]/95 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <div className="border-b border-white/10 px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/80">
                Your account
              </p>
              <div className="mt-3 flex items-center gap-3">
                <Avatar avatarUrl={user?.avatarUrl} size="large" />
                <div>
                  <p className="text-sm font-semibold text-white">{displayName}</p>
                  <p className="text-sm text-white/55">{compactDetail}</p>
                </div>
              </div>
            </div>

            <div className="border-b border-white/10 px-5 py-4">
              <div className="flex items-start justify-between gap-4 rounded-2xl border border-cyan-300/15 bg-cyan-300/10 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/85">
                    Current plan
                  </p>
                  <p className="mt-2 text-lg font-semibold text-white">Founder Pro</p>
                  <p className="mt-1 text-sm leading-6 text-white/60">
                    Multi-model board access, exports, and advanced session tools.
                  </p>
                </div>

                <Link
                  href="/billing"
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-cyan-300/25 bg-cyan-300 px-3 py-2 text-xs font-semibold text-[#061426] transition hover:shadow-[0_0_24px_rgba(103,232,249,0.22)]"
                >
                  Upgrade
                  <Sparkles size={14} />
                </Link>
              </div>
            </div>

            <div className="px-3 py-3">
              <div className="space-y-1">
                <MenuLink href="/profile" icon={<User size={16} />} label="Profile" />
                <MenuLink
                  href="/settings"
                  icon={<Settings size={16} />}
                  label="Settings"
                />
                <MenuLink
                  href="/settings/preferences"
                  icon={<Settings size={16} />}
                  label="Model Preferences"
                />
                <MenuLink
                  href={CENTRAL_PASSWORD_URL}
                  icon={<Lock size={16} />}
                  label="Update Password"
                />
                <MenuLink
                  href="/billing"
                  icon={<CreditCard size={16} />}
                  label="Billing & Plan"
                />
              </div>

              <div className="my-3 border-t border-white/10" />

              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm text-white/65 transition hover:bg-white/5 hover:text-white"
              >
                <span className="flex items-center gap-3">
                  <LogOut size={16} />
                  Sign Out
                </span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:border-cyan-300/25 hover:bg-white/10 ${TRIGGER_RAIL}`}
        aria-label="Open user menu"
        aria-expanded={open}
      >
        <Avatar avatarUrl={user?.avatarUrl} size="small" />

        <div className={`min-w-0 flex-1 ${EXPANDED_ONLY}`}>
          <p className="truncate text-sm font-semibold text-white">{displayName}</p>
          <p className="truncate text-xs text-white/55">{compactDetail}</p>
        </div>

        <ChevronUp
          size={16}
          className={`text-white/45 transition-transform duration-200 ${EXPANDED_ONLY} ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute bottom-16 left-0 z-50 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0A1B2E]/95 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl ${PANEL_RAIL}`}
        >
          <div className="border-b border-white/10 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/80">
              Your account
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar avatarUrl={user?.avatarUrl} size="large" />
              <div>
                <p className="text-sm font-semibold text-white">{displayName}</p>
                <p className="text-sm text-white/55">{displayEmail}</p>
              </div>
            </div>
          </div>

          <div className="border-b border-white/10 px-5 py-4">
            <div className="rounded-2xl border border-cyan-300/15 bg-cyan-300/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/85">
                Current plan
              </p>
              <p className="mt-2 text-lg font-semibold text-white">Founder Pro</p>
              <p className="mt-1 text-sm leading-6 text-white/60">
                Multi-model board access, exports, and advanced session tools.
              </p>

              <Link
                href="/billing"
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-cyan-300/25 bg-cyan-300 px-3 py-2 text-xs font-semibold text-[#061426] transition hover:shadow-[0_0_24px_rgba(103,232,249,0.22)]"
              >
                Upgrade
                <Sparkles size={14} />
              </Link>
            </div>
          </div>

          <div className="px-3 py-3">
            <div className="space-y-1">
              <MenuLink href="/profile" icon={<User size={16} />} label="Profile" />
              <MenuLink
                href="/settings"
                icon={<Settings size={16} />}
                label="Settings"
              />
              <MenuLink
                href="/settings/preferences"
                icon={<Settings size={16} />}
                label="Model Preferences"
              />
              <MenuLink
                href={CENTRAL_PASSWORD_URL}
                icon={<Lock size={16} />}
                label="Update Password"
              />
              <MenuLink
                href="/billing"
                icon={<CreditCard size={16} />}
                label="Billing & Plan"
              />
            </div>

            <div className="my-3 border-t border-white/10" />

            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm text-white/65 transition hover:bg-white/5 hover:text-white"
            >
              <span className="flex items-center gap-3">
                <LogOut size={16} />
                Sign Out
              </span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Avatar({
  avatarUrl,
  size,
}: {
  avatarUrl: string | null | undefined;
  size: "small" | "large";
}) {
  const dimensions = size === "small" ? "h-10 w-10" : "h-11 w-11";
  const iconSize = size === "small" ? 16 : 18;

  return (
    <div
      className={`flex ${dimensions} items-center justify-center overflow-hidden rounded-full border border-cyan-300/25 bg-cyan-300/10 text-cyan-200`}
    >
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <User size={iconSize} />
      )}
    </div>
  );
}

function MenuLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-white/5 hover:text-white"
    >
      <span className="flex items-center gap-3">
        {icon}
        {label}
      </span>
      <ChevronRight size={16} />
    </Link>
  );
}
