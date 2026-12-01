// Session-only persistence for the current briefing. Nothing leaves the browser.
import type { Briefing } from "./sada";

const KEY = "sada.briefing";

export function saveBriefing(b: Briefing | null) {
  try {
    if (b) sessionStorage.setItem(KEY, JSON.stringify(b));
    else sessionStorage.removeItem(KEY);
  } catch {}
}

export function loadBriefing(): Briefing | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Briefing) : null;
  } catch {
    return null;
  }
}

const RKEY = "sada.responses";
export type SavedResponse = { id: string; ref: string; view: string; at: string };

export function saveResponse(r: SavedResponse) {
  try {
    const all = loadResponses().filter((x) => x.id !== r.id);
    sessionStorage.setItem(RKEY, JSON.stringify([...all, r]));
  } catch {}
}

export function loadResponses(): SavedResponse[] {
  try {
    return JSON.parse(sessionStorage.getItem(RKEY) || "[]");
  } catch {
    return [];
  }
}
