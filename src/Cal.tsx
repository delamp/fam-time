import { useEffect, useRef, useState } from "react";
import { bestDays, everyone, iso, longDate, monthName, nextMonths, today, weekday, type FamilyState, kids, withKids, specialOn } from "./data";
import { Face, Faces } from "./Face";
import { leaving } from "./nav";
import { api, cheer, names, store, useAct } from "./shared";
import { Badge, Dock, Hero, Mark, MonthBar, MonthGrid, Specials, specialSay } from "./Ui";

type Marked = { person: string; month: string; days: number[] };
/** The whole family's days at once: tiny faces on every day someone is free. Tap a day for names. */
function Everyone({ month, free, open, onOpen }: { month: string; free: Marked[]; open: number; onOpen: (d: number) => void }) {
  const last = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate(), all = [...everyone(), ...kids()], whole = withKids(free), on = (d: number) => all.filter((p) => whole.some((f) => f.person === p && f.month === month && f.days.includes(d)));
  const box = useRef<HTMLDivElement>(null);
  // Bring the names into view, since the calendar is tall.
  useEffect(() => { if (open) box.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [open]);
  const here = open ? on(open) : [], away = all.filter((p) => !here.includes(p));
  return (
    <><div className="grid whole" role="group" aria-label={`Everyone’s ${monthName(month)}`}>
      {["S", "M", "T", "W", "T", "F", "S"].map((x, i) => <span key={i} className="dow" aria-hidden="true">{x}</span>)}
      {Array.from({ length: last }, (_, i) => i + 1).map((d) => { const x = iso(month, d), l = on(d), gone = x < today(); return (
        <button key={d} type="button" className={"day" + (l.length === all.length ? " full" : "") + (specialOn(x).length ? " special" : "")} disabled={gone} aria-pressed={open === d} aria-label={`${longDate(x)}. ${specialSay(x)}${l.length ? `${names(l)} free` : "Nobody has marked it"}`} onClick={() => onOpen(open === d ? 0 : d)}
          style={{ gridColumnStart: d === 1 ? weekday(x) + 1 : undefined, background: gone || !l.length ? undefined : `color-mix(in srgb, var(--m) ${Math.round(14 + (70 * l.length) / all.length)}%, #fff)` }}><Badge date={x} /><b>{d}</b><span className="tiny" aria-hidden="true">{!gone && l.slice(0, l.length > 4 ? 3 : 4).map((p) => <Face key={p} who={p} />)}{!gone && l.length > 4 && <i>+{l.length - 3}</i>}</span></button>); })}
    </div>
    <div className="who" role="status" ref={box}>{open ? <><h2>{longDate(iso(month, open))}</h2><Mark date={iso(month, open)} />{here.length ? <ul>{here.map((p) => <li key={p}><Face who={p} />{p}</li>)}</ul> : <p>Nobody has marked this day yet.</p>}{here.length > 0 && <p className="hint">{away.length ? `Not marked: ${names(away)}.` : "Works for everybody!"}</p>}</> : null}</div></>
  );
}
/** Everyone taps the days they're free. */
export function Calendar({ state, code, onState }: { state: FamilyState; code: string; onState: (s: FamilyState) => void }) {
  const all = nextMonths(12), me = state.me;
  // Late in the month, next month is the one people mean.
  const [at, setAt] = useState(() => (new Date().getDate() > 20 ? 1 : 0)), month = all[at], m = monthName(month);
  const sent = state.free.find((f) => f.person === me && f.month === month), key = `fam-free-${me}-${month}`;
  const read = () => { try { return JSON.parse(store.get(key) || "null") as number[] | null; } catch { return null; } };
  const [draft, setDraft] = useState<number[] | null>(read);
  useEffect(() => setDraft(read()), [key]);
  const [whole, setWhole] = useState(false), [open, setOpen] = useState(0);
  const { busy, act } = useAct();
  const mine = draft ?? sent?.days ?? [];
  const put = (days: number[] | null) => { setDraft(days); store.set(key, days ? JSON.stringify(days) : ""); };
  const tap = (d: number) => put(mine.includes(d) ? mine.filter((x) => x !== d) : [...mine, d].sort((a, b) => a - b));
  async function save(days = mine) { return act(`Saving your ${m}…`, async () => { onState(await api<FamilyState>({ action: "free", code, month, days })); put(null); return `Saved. Everyone can see your ${m}.`; }); }
  // Nothing marked gets lost: changing months, changing tabs or closing the app saves first.
  leaving.current = async () => (draft ? save() : true);
  useEffect(() => { const f = () => { if (document.visibilityState === "hidden") void leaving.current?.(); }; document.addEventListener("visibilitychange", f); return () => { document.removeEventListener("visibilitychange", f); leaving.current = null; }; }, []);
  const move = async (n: number) => { if (draft && !(await save())) return; setAt(at + n); setOpen(0); };

  const last = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate(), days = Array.from({ length: last }, (_, i) => i + 1);
  const others = state.free.filter((f) => f.month === month && f.person !== me);
  const every = (w: number) => { const l = days.filter((d) => weekday(iso(month, d)) === w && iso(month, d) >= today()), on = l.length > 0 && l.every((d) => mine.includes(d)); return { on, flip: () => { if (!on) cheer(l.filter((d) => !mine.includes(d)).map((d) => iso(month, d))); put(on ? mine.filter((d) => !l.includes(d)) : [...new Set([...mine, ...l])].sort((a, b) => a - b)); } }; };
  const filled = everyone().filter((p) => (p === me ? !!sent : others.some((f) => f.person === p))), not = everyone().filter((p) => !filled.includes(p));
  const top = bestDays([...others, { person: me, month, days: mine }], month).filter((x) => x.people.length > 1).slice(0, 3);
  return (
    <>
      {whole ? <Hero title="Who’s free when?" sub="Each face is someone who’s free that day. Tap a day to see names." /> : <Hero title="When are you free?" sub="Tap the days you’re free. The small number is how many of us can make it." />}
      <main className="page" inert={busy} aria-busy={busy}>
        <button type="button" className="btn swap" onClick={() => { setWhole(!whole); setOpen(0); }}>{whole ? "Mark my own days" : "See everyone’s availability"}</button>
        <section className="calbox"><MonthBar month={month} first={at === 0} last={at === all.length - 1} onMove={(n) => void move(n)} />
          {whole ? <Everyone month={month} free={[...others, { person: me, month, days: mine }]} open={open} onOpen={setOpen} /> : <><MonthGrid month={month} on={mine} tap={tap} free={state.free} me={me} />
          <div className="chips"><button type="button" aria-pressed={every(6).on} onClick={every(6).flip}>Every Saturday</button><button type="button" aria-pressed={every(0).on} onClick={every(0).flip}>Every Sunday</button>{mine.length > 0 && <button type="button" onClick={() => put([])}>Clear</button>}</div></>}{!(whole && open) && <Specials month={month} />}</section>
        {!whole && !draft && (sent ? <p className="ok"><i className="tick" aria-hidden="true">✓</i>Your {m} is saved.</p> : <button type="button" className="inline" onClick={() => void save([])}>I’m not free at all in {m}</button>)}
        {top.length > 0 && <section><h2>Best days so far</h2><ul className="tally">{top.map((x, i) => <li key={x.date} className={i === 0 ? "top" : ""}><span><b>{longDate(x.date)}</b><Mark date={x.date} /><Faces l={x.people} />{everyone().every((p) => x.people.includes(p)) ? "Works for everybody" : names(x.people)}</span><strong>{x.people.length}</strong></li>)}</ul></section>}
        {filled.length > 0 && not.length > 0 && <p className="hint">Haven’t filled in {m} yet: {names(not)}.</p>}
      </main>
      {draft && <Dock><button type="button" className="btn primary" disabled={busy} onClick={() => void save()}>{busy ? <><i className="spin" />Saving…</> : `Save my ${m}`}</button></Dock>}
    </>
  );
}
