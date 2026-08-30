import { Playfair_Display, DM_Sans, DM_Mono } from "next/font/google";

/**
 * Directorium dashboard typography — the Entrepreneuria design-system trio
 * (see temp/AI Boardroom Core Intelligence/_ds tokens/fonts.css):
 * Playfair Display for editorial headlines, DM Sans for body, DM Mono for
 * technical labels. Loaded via next/font so they are self-hosted; the shell
 * keeps Geist for non-dashboard routes.
 */
export const displayFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const bodyFont = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const monoFont = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
});
