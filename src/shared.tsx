import { useEffect, useRef, useState } from "react";
import { HOUSES, clock, drives, longDate, outing, setFaces, setHouses, type Result, type Style } from "./data";
import { Art } from "./Art";

// The Google script's web address. It is set in page.html, in the "fam-api" line.
export const API = document.querySelector<HTMLMetaElement>("meta[name=fam-api]")?.content ?? "";

export class ApiError extends Error { constructor(message: string, public code: string, public status: number) { super(message); } }

const READS = ["state", "admin", "login"];
// A change keeps the same id until we hear back, so sending it twice can only ever count once.
const ids = new Map<string, string>();
let changes = 0;
/** Goes up when a change starts and when it ends, so an older refresh can't overwrite newer answers. */
export const changeCount = () => changes;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, "0")).join("");

type Reply<T> = { ok: boolean; data: T & { token?: string; houses?: string[]; people?: string[][]; drives?: Record<string, number[]>; faces?: Record<string, string>; style?: Style }; error?: string; code?: string };
async function once<T>(body: string, ms: number): Promise<Reply<T>> {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), ms);
  // Plain text on purpose: Google's script service can't answer the extra check browsers send for JSON.
  try { return (await (await fetch(API, { method: "POST", redirect: "follow", signal: stop.signal, headers: { "content-type": "text/plain;charset=utf-8" }, body })).json()) as Reply<T>; }
  finally { clearTimeout(t); }
}
export async function api<T>(body: Record<string, unknown>): Promise<T> {
  const change = !READS.includes(String(body.action)), key = JSON.stringify(body);
  if (change) { if (!ids.has(key)) ids.set(key, newId()); changes++; }
  try {
    const text = JSON.stringify({ ...body, rid: ids.get(key), t: store.get("fam-token") });
    let j: Reply<T> | null = null;
    // Try again quietly if the connection drops, the reply gets lost, or two people save at the same moment.
    for (let n = 0; n < 3; n++) {
      if (n) await wait(1200 * n);
      j = await once<T>(text, n ? 12000 : 15000).catch(() => null);
      if (j && j.code !== "busy") break;
      if (!j && (n === 1 || !navigator.onLine)) break;
    }
    if (!j) throw new ApiError(navigator.onLine ? "That didn’t go through. Your connection may be slow. Tap again when you’re ready." : "You’re offline. Tap again once you’re connected.", "offline", 0);
    if (j.code !== "busy") ids.delete(key);
    if (!j.ok) { if (j.code === "signin") store.set("fam-token", ""); throw new ApiError(j.error ?? "Something went wrong. Try again.", j.code ?? "", 200); }
    if (j.data.token) store.set("fam-token", j.data.token);
    if (j.data.houses) setHouses(j.data.houses, j.data.people ?? [], j.data.drives ?? {});
    if (j.data.faces) setFaces(j.data.faces, j.data.style);
    return j.data;
  } finally { if (change) changes++; }
}

// ---- What the app is doing right now, always in view at the top of the screen
type Note = { kind: "work" | "ok" | "err"; text: string } | null;
let show: (n: Note) => void = () => {};
let hide = 0;
export function say(kind: "work" | "ok" | "err", text: string) {
  clearTimeout(hide); show({ kind, text });
  if (kind === "ok") hide = window.setTimeout(() => show(null), 4500);
}
export const hush = () => { clearTimeout(hide); show(null); };
export function Status() {
  const [n, setN] = useState<Note>(null);
  useEffect(() => { show = setN; return () => { show = () => {}; }; }, []);
  return <div className="status" role="status" aria-live="polite">{n && <p className={n.kind}>{n.kind === "work" ? <i className="spin" /> : <i aria-hidden="true">{n.kind === "ok" ? "✓" : "!"}</i>}<span>{n.text}</span>{n.kind === "err" && <button type="button" onClick={hush} aria-label="Dismiss">✕</button>}</p>}</div>;
}
/** Runs one thing at a time. Extra taps while it's working are ignored, and the person always sees what's happening. */
export function useAct() {
  const on = useRef(false), [busy, setBusy] = useState(false);
  async function act(doing: string, job: () => Promise<string | void>): Promise<boolean> {
    if (on.current) return false;
    on.current = true; setBusy(true); say("work", doing);
    const slow = setTimeout(() => say("work", "Still working on it. No need to tap again."), 6000);
    try { const done = await job(); clearTimeout(slow); if (done) say("ok", done); else hush(); return true; }
    catch (e) { clearTimeout(slow); say("err", (e as Error).message); return false; }
    finally { clearTimeout(slow); on.current = false; setBusy(false); }
  }
  return { busy, act };
}
export function Loading({ text }: { text: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSlow(true), 5000); return () => clearTimeout(t); }, []);
  return <p className="loading" role="status"><i className="spin" />{slow ? "Still loading. Your connection may be slow." : text}</p>;
}
/** A button that asks once more before doing something people will notice. */
export function Sure({ label, ask, yes, onYes }: { label: string; ask: string; yes: string; onYes: () => void }) {
  const [on, setOn] = useState(false);
  if (!on) return <button type="button" className="btn" onClick={() => setOn(true)}>{label}</button>;
  return <div className="panel sure"><p>{ask}</p><div className="row"><button type="button" className="btn primary" onClick={() => { setOn(false); onYes(); }}>{yes}</button><button type="button" className="btn" onClick={() => setOn(false)}>Cancel</button></div></div>;
}
/** Like useState, but a half-filled form survives a phone call or a closed app. */
export function useSaved<T>(key: string, first: T) {
  const [v, setV] = useState<T>(() => { try { return (JSON.parse(store.get(key) || "null") as T | null) ?? first; } catch { return first; } });
  return [v, (x: T) => { setV(x); store.set(key, JSON.stringify(x)); }] as const;
}
export const store = {
  get: (k: string) => { try { return localStorage.getItem(k) ?? ""; } catch { return ""; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode: the page still works */ } },
};
/** Opens the phone's share sheet, or a text message where there isn't one. */
export async function shareText(text: string) {
  if (navigator.share) {
    try { await navigator.share({ text }); return; } catch (e) { if (["AbortError", "InvalidStateError"].includes((e as Error).name)) return; }
  }
  window.location.href = `sms:?&body=${encodeURIComponent(text)}`;
}
export const names = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const android = () => /android/i.test(navigator.userAgent);
/** Android opens Google Calendar with the event filled in; iPhones and computers get a calendar file. */
export function calendarUrl(r: Result) {
  const x = outing(r.option), where = [x.name, x.place].filter(Boolean).join(", ");
  if (!android()) return `${API}?${new URLSearchParams({ cal: "1", n: x.name, l: where, d: r.date, t: r.time, e: r.dinner })}`;
  const day = r.date.replace(/-/g, ""), h = Number(r.time.slice(0, 2)), end = String(Math.min(h + 3, 23)).padStart(2, "0") + r.time.slice(3);
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: `Fam Time: ${x.name}`, dates: `${day}T${r.time.replace(":", "")}00/${day}T${end}00`, ctz: "America/New_York", location: where, details: r.dinner ? `Food after: ${r.dinner}` : "" })}`;
}
export const resultText = (r: Result) => `Fam Time is set! ${outing(r.option).name}, ${longDate(r.date)} at ${clock(r.time)}.${r.dinner ? ` Food after at ${r.dinner}.` : ""}${r.booker ? ` ${r.booker} is booking it.` : " Each house books its own spot."}${r.treat ? ` It’s on ${r.treat}.` : ""}`;

const STEPS = ["Find the date", "Take a vote", "Get it booked"];
export const Steps = ({ at, skip }: { at: number; skip?: boolean }) => (
  <ol className="steps">{STEPS.map((t, i) => skip && i === 1 ? null : <li key={t} className={i < at ? "past-step" : i === at ? "now" : ""} aria-current={i === at ? "step" : undefined}>{t}</li>)}</ol>
);

export function ResultCard({ r }: { r: Result }) {
  const x = outing(r.option);
  return (
    <article className="result">
      <Art id={r.option} className="result-art" />
      <div className="result-body">
        <h1>{x.name}</h1>
        <p className="when">{longDate(r.date)}, {clock(r.time)}</p>
        {x.place && <p>{x.url ? <a href={x.url} target="_blank" rel="noreferrer">{x.place}</a> : x.place}</p>}
        {r.dinner && <p>Food after: <b>{r.dinner}</b></p>}
        {(r.booker || r.treat) && <p>{r.booker && <><b>{r.booker}</b> is booking it. </>}{r.treat && <>It’s on <b>{r.treat}</b>.</>}</p>}
        {!r.booker && <p>Each house books its own spot.</p>}
        {r.note && <p className="note">{r.note}</p>}
        {drives(r.option).length > 0 && (
          <><h2>Leave home by</h2>
            <dl className="leave">{HOUSES.map((h, i) => <div key={h}><dt>{h}</dt><dd>{clock(r.time, drives(r.option)[i])}</dd></div>)}</dl></>
        )}
        <a className="btn primary" href={calendarUrl(r)} target="_blank" rel="noreferrer" onClick={() => say("ok", "Opening your calendar…")}>Add to calendar</a>
      </div>
    </article>
  );
}

export const HOME = `${location.origin}${location.pathname}`;
export const ownLink = (code: string) => `${HOME}#${code}`;
export const standalone = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
