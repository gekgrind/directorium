/**
 * Shell preferences shared by the server layout and the client shell.
 *
 * This module carries no "use client" directive on purpose. A Server
 * Component that imports a value from a client module receives a client
 * reference, not the value, so the cookie name has to live somewhere both
 * environments can read it literally.
 */

/**
 * "auto" means the user has expressed no preference, so the viewport
 * decides: expanded at >=1280px, icon rail at 768-1279px. Resolved in CSS
 * rather than JS so server-rendered markup is already correct.
 */
export type SidebarPref = "auto" | "expanded" | "collapsed";

export const SIDEBAR_COOKIE = "sidebar_state";

/** 7 days, in seconds. */
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export function parseSidebarPref(value: string | undefined): SidebarPref {
  return value === "expanded" || value === "collapsed" ? value : "auto";
}
