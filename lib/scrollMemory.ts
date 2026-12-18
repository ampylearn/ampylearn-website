"use client";

/** Not in TypeScript's own types yet. */
type WithNavigation = {
  navigation?: { currentEntry?: { key: string } | null };
};

const STORAGE_KEY = "ampylearn:scroll";
const MAX_ENTRIES = 50;

/**
 * Scroll positions, one for each entry of the browser's history: the same page
 * visited twice has two. Browsers without the Navigation API share one per path.
 */
let positions: Map<string, number> | undefined;

const entryKey = () =>
  (window as WithNavigation).navigation?.currentEntry?.key ??
  window.location.pathname;

function load() {
  if (positions) return positions;
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    positions = new Map(stored ? JSON.parse(stored) : []);
  } catch {
    positions = new Map(); // storage is blocked: remember for this visit only
  }
  return positions;
}

/** Remembers where the visitor is on the current page. */
export function rememberScroll() {
  const map = load();
  const key = entryKey();
  map.delete(key); // to the end: the first is the oldest
  map.set(key, Math.round(window.scrollY));
  if (map.size > MAX_ENTRIES) map.delete(map.keys().next().value!);
}

export const rememberedScroll = () => load().get(entryKey()) ?? 0;

export function storeScroll() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...load()]));
  } catch {
    // Full or blocked: nothing to do.
  }
}
