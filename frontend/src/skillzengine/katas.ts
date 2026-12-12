// Embedded mode only: turns a SkillzEngine kata id into this app's route and back.
// Ids are kata slugs; the catalog build fails if two katas ever share one.

import { loadIndex } from "../lib/static-content";
import { requestedKata } from "./bridge";

// SkillzEngine offers the Python katas: the static site can't run the Rust ones.
const LANG = "python";
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const routes = new Map<string, string>();

export const kataRoute = (id: string): string | undefined => routes.get(id);

/** The kata a pathname shows, or null for any other page. */
export function kataAt(pathname: string): string | null {
  const path = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname;
  const id = path.split("/").pop() ?? "";
  return routes.get(id) === path ? id : null;
}

/**
 * Loads the kata list and, when the page opened without a route, goes to the kata
 * SkillzEngine asked for. Runs before the first render, so the landing page never flashes.
 */
export async function openRequestedKata(): Promise<void> {
  for (const [track, { katas }] of Object.entries(await loadIndex())) {
    for (const k of katas) routes.set(k.id, `/${LANG}/${track}/${k.phase}/${k.id}`);
  }
  const { pathname, search } = window.location;
  const route = kataRoute(requestedKata() ?? "");
  if (route && pathname === import.meta.env.BASE_URL) {
    window.history.replaceState(null, "", BASE + route + search);
  }
}
