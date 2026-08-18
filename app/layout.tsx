import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import BlueprintBackground from "@/components/BlueprintBackground";
import { ClickSpark } from "@/components/global/ClickSpark";
import AppShell from "@/components/directorium/AppShell";
import {
  SIDEBAR_COOKIE,
  parseSidebarPref,
} from "@/lib/directorium/shell-prefs";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * Server component so the sidebar's persisted state is known before first
 * paint — a collapsed rail must never flash open during hydration.
 *
 * `cookies()` is a request-time API (async since Next 15), so reading it
 * here opts every route into dynamic rendering. That is the accepted cost
 * of a flash-free shell; the alternative (client-side cookie read) paints
 * the wrong state first.
 */
export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const cookieStore = await cookies();
  const sidebarPref = parseSidebarPref(cookieStore.get(SIDEBAR_COOKIE)?.value);

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="relative h-dvh overflow-hidden bg-[#061426] text-[#F5FBFF] antialiased">
        <ClickSpark />
        <BlueprintBackground />
        <AppShell sidebarPref={sidebarPref}>{children}</AppShell>
      </body>
    </html>
  );
}
