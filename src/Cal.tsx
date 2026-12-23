import { useEffect, useState } from "react";
import { bestDays, everyone, iso, longDate, monthName, nextMonths, today, weekday, type FamilyState } from "./data";
import { Faces } from "./Face";
import { leaving } from "./nav";
import { api, names, store, useAct } from "./shared";
import { Dock, Hero, MonthBar, MonthGrid } from "./Ui";

/** Everyone taps the days they're free. */
export function Calendar({ state, code, onState }: { state: FamilyState; code: string; onState: (s: FamilyState) => void }) {
  const all = nextMonths(12), me = state.me;
  // Late in the month, next month is the one people mean.
  const [at, setAt] = useState(() => (new Date().getDate() > 20 ? 1 : 0)), month = all[at], m = monthName(month);
  const sent = state.free.find((f) => f.person === me && f.month === month), key = `fam-free-${me}-${month}`;
  const read = () => { try { return JSON.parse(store.get(key) || "null") as number[] | null; } catch { return null; } };
  const [draft, setDraft] = useState<number[] | null>(read);
  useEffect(() => setDraft(read()), [key]);
  const { busy, act } = useAct();
  const mine = draft ?? sent?.days ?? [];
  const put = (days: number[] | null) => { setDraft(days); store.set(key, days ? JSON.stringify(days) : ""); };
  const tap = (d: number) => put(mine.includes(d) ? mine.filter((x) => x !== d) : [...mine, d].sort((a, b) => a - b));
  async function save(days = mine) { return act(`Saving your ${m}…`, async () => { onState(await api<FamilyState>({ action: "free", code, month, days })); put(null); return `Saved. Everyone can see your ${m}.`; }); }
  // Nothing marked gets lost: changing months, changing tabs or closing the app saves first.
  leaving.current = async () => (draft ? save() : true);
  useEffect(() => { const f = () => { if (document.visibilityState === "hidden") void leaving.current?.(); }; document.addEventListener("visibilitychange", f); return () => { document.removeEventListener("visibilitychange", f); leaving.current = null; }; }, []);
  const move = async (n: number) => { if (draft && !(await save())) return; setAt(at + n); };

  const last = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate(), days = Array.from({ length: last }, (_, i) => i + 1);
  const others = state.free.filter((f) => f.month === month && f.person !== me);
  const every = (w: number) => { const l = days.filter((d) => weekday(iso(month, d)) === w && iso(month, d) >= today()), on = l.length > 0 && l.every((d) => mine.includes(d)); return { on, flip: () => put(on ? mine.filter((d) => !l.includes(d)) : [...new Set([...mine, ...l])].sort((a, b) => a - b)) }; };
  const filled = everyone().filter((p) => (p === me ? !!sent : others.some((f) => f.person === p))), not = everyone().filter((p) => !filled.includes(p));
  const top = bestDays([...others, { person: me, month, days: mine }], month).filter((x) => x.people.length > 1).slice(0, 3);
  return (
    <>
      <Hero title="When are you free?" sub="Tap the days that work. The brighter the day, the more of us are free." />
      <main className="page" inert={busy} aria-busy={busy}>
        <section className="calbox"><MonthBar month={month} first={at === 0} last={at === all.length - 1} onMove={(n) => void move(n)} />
          <MonthGrid month={month} on={mine} tap={tap} free={state.free} me={me} />
          <div className="chips"><button type="button" aria-pressed={every(6).on} onClick={every(6).flip}>Every Saturday</button><button type="button" aria-pressed={every(0).on} onClick={every(0).flip}>Every Sunday</button>{mine.length > 0 && <button type="button" onClick={() => put([])}>Clear</button>}</div></section>
        {!draft && (sent ? <p className="ok"><i className="tick" aria-hidden="true">✓</i>Your {m} is saved.</p> : <button type="button" className="inline" onClick={() => void save([])}>I’m not free at all in {m}</button>)}
        {top.length > 0 && <section><h2>Best days so far</h2><ul className="tally">{top.map((x, i) => <li key={x.date} className={i === 0 ? "top" : ""}><span><b>{longDate(x.date)}</b><Faces l={x.people} />{x.people.length === everyone().length ? "Works for everybody" : names(x.people)}</span><strong>{x.people.length}</strong></li>)}</ul></section>}
        {filled.length > 0 && not.length > 0 && <p className="hint">Haven’t filled in {m} yet: {names(not)}.</p>}
      </main>
      {draft && <Dock><button type="button" className="btn primary" disabled={busy} onClick={() => void save()}>{busy ? <><i className="spin" />Saving…</> : `Save my ${m}`}</button></Dock>}
    </>
  );
}
