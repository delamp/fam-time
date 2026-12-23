import { useEffect, useState } from "react";
import { bestDays, everyone, iso, longDate, monthName, nextMonths, today, weekday, type FamilyState } from "./data";
import { Faces } from "./Face";
import { api, names, store, useAct } from "./shared";

/** Everyone taps the days they're free. The more people free, the brighter the day. */
export function Calendar({ state, code, onState, leave }: { state: FamilyState; code: string; onState: (s: FamilyState) => void; leave: { current: (() => Promise<boolean>) | null } }) {
  const all = nextMonths(12), [at, setAt] = useState(0), month = all[at], m = monthName(month), me = state.me;
  const sent = state.free.find((f) => f.person === me && f.month === month);
  const key = `fam-free-${me}-${month}`;
  const read = () => { try { return JSON.parse(store.get(key) || "null") as number[] | null; } catch { return null; } };
  const [draft, setDraft] = useState<number[] | null>(read);
  useEffect(() => setDraft(read()), [key]);
  const { busy, act } = useAct();
  const mine = draft ?? sent?.days ?? [];
  const put = (days: number[] | null) => { setDraft(days); store.set(key, days ? JSON.stringify(days) : ""); };
  const tap = (d: number) => put(mine.includes(d) ? mine.filter((x) => x !== d) : [...mine, d].sort((a, b) => a - b));

  async function save(days = mine) {
    return act(`Saving your ${m}…`, async () => { onState(await api<FamilyState>({ action: "free", code, month, days })); put(null); return `Saved. Everyone can see your ${m}.`; });
  }
  // Nothing marked gets lost: switching months or screens saves first.
  const go = async (n: number) => { if (draft && !(await save())) return; setAt(n); };
  leave.current = async () => (draft ? save() : true);
  useEffect(() => () => { leave.current = null; }, []);

  const last = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate(), days = Array.from({ length: last }, (_, i) => i + 1);
  const others = state.free.filter((f) => f.month === month && f.person !== me);
  const freeOn = (d: number) => [...(mine.includes(d) ? [me] : []), ...others.filter((f) => f.days.includes(d)).map((f) => f.person)];
  const every = (w: number) => { const l = days.filter((d) => weekday(iso(month, d)) === w && iso(month, d) >= today()); return { on: l.length > 0 && l.every((d) => mine.includes(d)), flip: () => put(l.every((d) => mine.includes(d)) ? mine.filter((d) => !l.includes(d)) : [...new Set([...mine, ...l])].sort((a, b) => a - b)) }; };
  const filled = everyone().filter((p) => (p === me ? !!sent : others.some((f) => f.person === p))), not = everyone().filter((p) => !filled.includes(p));
  const top = bestDays([...others, { person: me, month, days: mine }], month).filter((x) => x.people.length > 1).slice(0, 3);

  return (
    <section className="cal" inert={busy} aria-busy={busy}>
      <header><h1>When are we free?</h1><p>Tap the days you’re free. Brighter days work for more of us.</p></header>
      <div className="month"><button type="button" className="btn" disabled={at === 0} onClick={() => void go(at - 1)} aria-label="Month before">‹</button><h2 aria-live="polite">{m} {month.slice(0, 4)}</h2><button type="button" className="btn" disabled={at === all.length - 1} onClick={() => void go(at + 1)} aria-label="Next month">›</button></div>
      <div className="grid" role="group" aria-label={`${m}, days you’re free`}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="dow" aria-hidden="true">{d}</span>)}
        {days.map((d) => { const date = iso(month, d), n = freeOn(d).length, on = mine.includes(d), gone = date < today(); return (
          <button type="button" key={date} className="day" disabled={gone} aria-pressed={on} aria-label={`${longDate(date)}. ${on ? "You’re free. " : ""}${n} of ${everyone().length} free`} onClick={() => tap(d)}
            style={{ gridColumnStart: d === 1 ? weekday(date) + 1 : undefined, background: gone || !n ? undefined : `color-mix(in srgb, var(--m) ${Math.round(18 + (82 * n) / everyone().length)}%, #fff)` }}>
            <b>{d}</b><small>{n && !gone ? n : ""}</small></button>); })}
      </div>
      <div className="chips"><button type="button" aria-pressed={every(6).on} onClick={every(6).flip}>Every Saturday</button><button type="button" aria-pressed={every(0).on} onClick={every(0).flip}>Every Sunday</button>{mine.length > 0 && <button type="button" onClick={() => put([])}>Clear</button>}</div>
      {top.length > 0 && <div className="best"><h3>Best days so far</h3><ul className="tally">{top.map((x, i) => <li key={x.date} className={i === 0 ? "top" : ""}><span><b>{longDate(x.date)}</b><Faces l={x.people} />{x.people.length === everyone().length ? "Works for everybody" : names(x.people)}</span><strong>{x.people.length}</strong></li>)}</ul></div>}
      <p className="hint">{filled.length ? `${names(filled)} ${filled.length === 1 ? "has" : "have"} filled in ${m}.` : `Nobody has filled in ${m} yet.`}{not.length > 0 && filled.length > 0 && ` Not yet: ${names(not)}.`}</p>
      <div className={draft ? "send" : "send still"}>{draft ? <button type="button" className="btn primary" onClick={() => void save()}>{busy ? <><i className="spin" />Saving…</> : `Save my ${m}`}</button>
        : sent ? <p className="ok">✓ Your {m} is saved.</p> : <button type="button" className="btn" onClick={() => void save([])}>I’m not free in {m}</button>}</div>
    </section>
  );
}
