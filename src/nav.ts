import { useEffect, useState } from "react";
import { store } from "./shared";

/** Where you are: a tab, and sometimes a page inside it. The phone's back button works because each one is a step in its history. */
export type Tab = "next" | "cal" | "me" | "manage";
export type Spot = { tab: Tab; s: string };
const read = (): Spot => (history.state as Spot | null)?.tab ? (history.state as Spot) : { tab: /^#(admin|setup)/.test(location.hash) ? "manage" : "next", s: "" };
const heard = new Set<() => void>();
/** A page can ask to finish something (like saving) before you leave it. */
export const leaving: { current: (() => Promise<boolean>) | null } = { current: null };
export function useSpot() {
  const [x, set] = useState(read);
  useEffect(() => { const f = () => { set(read()); scrollTo(0, 0); }; heard.add(f); addEventListener("popstate", f); return () => { heard.delete(f); removeEventListener("popstate", f); }; }, []);
  return x;
}
export async function go(tab: Tab, s = "") {
  const at = read();
  if (at.tab === tab && at.s === s) return scrollTo({ top: 0, behavior: "smooth" });
  if (at.tab !== tab && leaving.current && !(await leaving.current())) return;
  history.pushState({ tab, s }, "", tab === "manage" ? "#admin" : `#${store.get("fam-code")}`);
  heard.forEach((f) => f());
}
export const back = (tab: Tab) => { if (history.state && history.length > 1) history.back(); else void go(tab); };
