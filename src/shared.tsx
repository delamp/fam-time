import { HOUSES, clock, drives, longDate, outing, setHouses, type Result } from "./data";
import { Art } from "./Art";

// The Google script's web address. It is set in page.html, in the "fam-api" line.
export const API = document.querySelector<HTMLMetaElement>("meta[name=fam-api]")?.content ?? "";

export class ApiError extends Error { constructor(message: string, public code: string, public status: number) { super(message); } }
export async function api<T>(body: Record<string, unknown>): Promise<T> {
  let r: Response;
  // Plain text on purpose: Google's script service can't answer the extra check browsers send for JSON.
  try { r = await fetch(API, { method: "POST", redirect: "follow", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...body, t: store.get("fam-token") }) }); }
  catch { throw new ApiError("Can’t reach the family sheet. Check your connection and try again.", "offline", 0); }
  const j = (await r.json().catch(() => ({ ok: false }))) as { ok: boolean; data: T & { token?: string; houses?: string[]; people?: string[][]; drives?: Record<string, number[]> }; error?: string; code?: string };
  if (!j.ok) { if (j.code === "signin") store.set("fam-token", ""); throw new ApiError(j.error ?? "Something went wrong. Try again.", j.code ?? "", r.status); }
  if (j.data.token) store.set("fam-token", j.data.token);
  if (j.data.houses) setHouses(j.data.houses, j.data.people ?? [], j.data.drives ?? {});
  return j.data;
}
export const store = {
  get: (k: string) => { try { return localStorage.getItem(k) ?? ""; } catch { return ""; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode: the page still works */ } },
};
/** Opens the phone's share sheet, or a text message where there isn't one. */
export async function shareText(text: string) {
  if (navigator.share) {
    try { await navigator.share({ text }); return; } catch (e) { if ((e as Error).name === "AbortError") return; }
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
export const Steps = ({ at }: { at: number }) => (
  <ol className="steps">{STEPS.map((t, i) => <li key={t} className={i < at ? "past-step" : i === at ? "now" : ""} aria-current={i === at ? "step" : undefined}>{t}</li>)}</ol>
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
        <a className="btn primary" href={calendarUrl(r)} target="_blank" rel="noreferrer">Add to calendar</a>
      </div>
    </article>
  );
}
