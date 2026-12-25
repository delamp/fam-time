import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "react";
import { PLACE, everyone, iso, longDate, lookNow, monthName, outing, shortDate, today, weekday, type Free, type Ranked, kids, withKids, together, eventName, type Round, specialIn, specialName, specialOn, type Special, wearing } from "./data";
import { hasMore, openMore } from "./More";
import { cheer, names } from "./shared";
import { Art } from "./Art";
import { Closet, Face, Faces, Glyph, Icon } from "./Face";
import { back, go, leaving, type Tab } from "./nav";

const BULBS = ["#ffb71b", "#f2482b", "#a9d3f5", "#ffb9cf"];
/** What each theme hangs at the top of the screen. */
function Deco() {
  const look = lookNow();
  if (look === "christmas") return <div className="deco lights" aria-hidden="true">{[0, 1, 2, 3, 4].map((t) => <svg key={t} viewBox="0 0 400 44"><path d="M-10 4Q45 34 100 8T200 8 300 8 410 4" fill="none" stroke="#062a20" strokeWidth="3" />{Array.from({ length: 12 }, (_, i) => { const x = 16 + i * 33.4, w = ((x + 0.01) % 100) / 100, y = 8 + 13 * Math.sin(Math.PI * w); return <g key={i} transform={`translate(${x} ${y}) rotate(${(w - 0.5) * -24})`}><rect x="-3" y="0" width="6" height="5" rx="1.500" fill="#062a20" /><path className={i % 2 ? "b1" : "b2"} d="M-5 9Q-5 4 0 4T5 9Q5 15 0 20-5 15-5 9Z" fill={BULBS[i % 4]} /></g>; })}</svg>)}</div>;
  if (look === "winter") return <><svg className="deco" viewBox="0 0 400 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g stroke="#fff" strokeWidth="2.200" strokeLinecap="round" opacity=".55">{[[375, 20, 9], [391, 46, 6], [350, 9, 4.500]].map(([x, y, r]) => <g key={x} transform={`translate(${x} ${y})`}>{[0, 60, 120].map((a) => <path key={a} d={`M0-${r}V${r}M-${r / 3}-${r * 0.75}L0-${r * 0.45} ${r / 3}-${r * 0.75}M-${r / 3} ${r * 0.75}L0 ${r * 0.45} ${r / 3} ${r * 0.75}`} transform={`rotate(${a})`} fill="none" />)}</g>)}</g></svg><svg className="snow" viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26V14Q40 2 90 11T190 9 280 13 400 6V26Z" fill="var(--p)" /></svg></>;
  return null;
}
/** The top of every screen: where you are and the one thing to know. */
export function Hero({ title, sub, up, children, face, icon }: { title: ComponentChildren; sub?: ComponentChildren; up?: Tab; children?: ComponentChildren; face?: string; icon?: string }) {
  return (
    <header className={"hero" + (children ? " has-row" : "")}><Deco /><div className="hero-in">
      {up && <button type="button" className="up" onClick={() => back(up)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>Back</button>}
      {face ? <Face who={face} big /> : icon && <Icon id={icon} big />}
      <h1>{title}</h1>{sub && <p>{sub}</p>}{children}</div></header>
  );
}
/** The whole family. Everyone shows in full. The ones who answered are lit up. */
export function Roster({ done, onTap, word = "answered" }: { done: string[]; onTap?: (p: string) => void; word?: string }) {
  const all = everyone(), half = Math.ceil(all.length / 2);
  return <div className="rosters">{[all.slice(0, half), all.slice(half)].map((l, i) => <ul key={i} className="roster" style={{ gridTemplateColumns: `repeat(${half}, minmax(0, 1fr))` }}>{l.map((p) => { const on = done.includes(p), label = `${p}, ${on ? word : `hasn’t ${word} yet`}`; return <li key={p} className={on ? "up-now" : ""}>{onTap ? <button type="button" aria-label={label} onClick={() => onTap(p)}><Face who={p} /></button> : <span role="img" aria-label={label}><Face who={p} /></span>}</li>; })}</ul>)}</div>;
}
const T: Record<Tab, [string, ComponentChildren]> = {
  next: ["Home", <path d="M4 11.500 12 4.500l8 7V20h-5.500v-5h-5v5H4Z" />], cal: ["Calendar", <><rect x="4" y="5.500" width="16" height="14.500" rx="2.500" /><path d="M4 10.500h16M8.500 3v4M15.500 3v4" /></>],
  me: ["Me", null], manage: ["Manage", <path d="M4 7h9M17.500 7H20M4 17h3M11.500 17H20M15.250 4.500v5M9.250 14.500v5" />],
};
export function TabBar({ tab, me, manage }: { tab: Tab; me: string; manage: boolean }) {
  return <nav className="bar" aria-label="Main">{(Object.keys(T) as Tab[]).filter((t) => t !== "manage" || manage).map((t) => <button key={t} type="button" aria-current={tab === t ? "page" : undefined} onClick={() => void go(t)}>{t === "me" && me && everyone().includes(me) ? <Face who={me} /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{T[t][1] ?? <><circle cx="12" cy="8.500" r="4" /><path d="M4.500 20q1-6 7.500-6t7.500 6" /></>}</svg>}{T[t][0]}</button>)}</nav>;
}
/** A line you tap to open something. */
export const Row = ({ title, sub, icon, onClick }: { title: string; sub?: ComponentChildren; icon?: ComponentChildren; onClick: () => void }) => (
  <li><button type="button" className="rowbtn" onClick={onClick}>{icon}<span><b>{title}</b>{sub && <small>{sub}</small>}</span><svg className="go" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" /></svg></button></li>
);
/** What we're doing, when it's already decided. */
export const Stamp = () => <span className="stamp">Paid for!</span>;
export function Going({ id, treat, me = "" }: { id: string; treat?: string; me?: string }) {
  const x = outing(id), more = hasMore(id), inside = <><span className="art"><Art id={id} />{treat && <Stamp />}</span><span className="words"><b>{x.name}</b>{x.lead && <span>{x.lead}</span>}{treat ? <strong>It’s on {treat}</strong> : x.cost && <span>{x.cost}</span>}{more && <u>See what’s there</u>}</span></>;
  return more ? <button type="button" className="going" onClick={() => openMore(id, me, treat)}>{inside}</button> : <div className="going">{inside}</div>;
}
/** The big button that stays in reach of your thumb. */
export const Dock = ({ children, bar = true }: { children: ComponentChildren; bar?: boolean }) => <div className={"dock" + (bar ? "" : " low")}><div>{children}</div></div>;

/** Dress up one icon. The big picture and every choice show the whole look so far. */
export function Customize({ id, title, save, busy, onSave, onClose }: { id: string; title: string; save: string; busy: boolean; onSave: (id: string) => Promise<boolean>; onClose: () => void }) {
  const [now, setNow] = useState(id), plain = wearing(id).base, done = useRef(false);
  // However they leave (another tab, the back button, closing the app), what they tried on is kept. Only "never mind" drops it.
  const keep = async () => { if (done.current || now === id) return true; done.current = true; const ok = await onSave(now); if (!ok) done.current = false; return ok; };
  const last = useRef(keep); last.current = keep; leaving.current = () => last.current();
  useEffect(() => {
    scrollTo(0, 0);
    const f = () => { if (document.visibilityState === "hidden") void last.current(); };
    document.addEventListener("visibilitychange", f);
    return () => { document.removeEventListener("visibilitychange", f); leaving.current = null; void last.current(); };
  }, []);
  return (
    <><Hero title={title} icon={now} sub="Mix and match. It saves by itself when you leave." />
      <main className="page" inert={busy} aria-busy={busy}><Closet id={now} onTry={setNow} /><div className="later">{now !== plain && <button type="button" className="inline" onClick={() => setNow(plain)}>Take it all off and start over</button>}<button type="button" className="inline" onClick={() => { done.current = true; onClose(); }}>Never mind, keep what I had</button></div></main>
      <Dock><button type="button" className="btn primary" disabled={busy || now === id} onClick={() => void keep()}>{now === id ? "Try something on" : save}</button></Dock></>
  );
}
/** The cake or heart on a day in the calendar. */
export const Badge = ({ date }: { date: string }) => { const l = specialOn(date); return <>{[...new Set(l.map((x) => x.kind))].map((k) => <span key={k} className={"badge " + k} aria-hidden="true"><Glyph kind={k} /></span>)}</>; };
export const specialSay = (date: string) => specialOn(date).map((x) => `${specialName(x)}. `).join("");
/** The same thing in words, for a day in a list. */
export const Mark = ({ date }: { date: string }) => <>{specialOn(date).map((x) => <small key={specialName(x)} className="mark"><span className="badge" aria-hidden="true"><Glyph kind={x.kind} /></span>{specialName(x)}</small>)}</>;
/** On the page for a day that's been picked. */
export const Also = ({ date }: { date: string }) => (specialOn(date).length ? <div className="also"><Mark date={date} /></div> : null);
/** What the cakes and hearts in this month stand for. */
export const Specials = ({ month }: { month: string }) => { const l = specialIn(month); return l.length ? <ul className="specials" aria-label={`Special days in ${monthName(month)}`}>{l.map((x) => { const d = `${month.slice(0, 5)}${x.day}`; return <li key={specialName(x)}><span className="badge" aria-hidden="true"><Glyph kind={x.kind} /></span><span><b>{specialName(x)}</b>{d === today() ? "Today!" : longDate(d)}</span><Faces l={x.who} /></li>; })}</ul> : null; };

/** One month to tap. Brighter days work for more people. */
export function MonthGrid({ month, on, tap, free, me }: { month: string; on: number[]; tap: (d: number) => void; free: Free[]; me?: string }) {
  const m = monthName(month), last = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate(), all = everyone().length + kids().length;
  const whole = withKids([...free.filter((f) => f.month === month && f.person !== me), ...(me ? [{ person: me, month, days: on }] : [])]);
  return (
    <div className="grid" role="group" aria-label={m}>
      {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="dow" aria-hidden="true">{d}</span>)}
      {Array.from({ length: last }, (_, i) => i + 1).map((d) => {
        const date = iso(month, d), picked = on.includes(d), gone = date < today();
        const n = whole.filter((f) => f.days.includes(d)).length;
        return <button type="button" key={date} className={"day" + (specialOn(date).length ? " special" : "")} disabled={gone} aria-pressed={picked} aria-label={`${longDate(date)}. ${specialSay(date)}${me && picked ? "You’re free. " : ""}${n} of ${all} free`} onClick={() => { tap(d); if (!picked) cheer([date]); }}
          style={{ gridColumnStart: d === 1 ? weekday(date) + 1 : undefined, background: gone || !n ? undefined : `color-mix(in srgb, var(--m) ${Math.round(18 + (82 * n) / all)}%, #fff)` }}><Badge date={date} /><b>{d}</b><small>{n && !gone ? n : ""}</small></button>;
      })}
    </div>
  );
}
export const MonthBar = ({ month, first, last, onMove }: { month: string; first: boolean; last: boolean; onMove: (n: number) => void }) => {
  const arrow = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return <div className="month"><button type="button" disabled={first} onClick={() => onMove(-1)} aria-label="Month before">{arrow("M15 5l-7 7 7 7")}</button><h2 aria-live="polite">{monthName(month)} {month.slice(0, 4)}</h2><button type="button" disabled={last} onClick={() => onMove(1)} aria-label="Next month">{arrow("m9 5 7 7-7 7")}</button></div>;
};
const plus = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
/** The usual deadline: four days out, or sooner if the day itself is close. */
export const soon = (limit = "") => { const x = plus(4); return limit && x > limit ? limit : x; };
/** Pick a deadline with one tap. The calendar box is there for anything else. */
export function By({ label, value, set, limit = "" }: { label: string; value: string; set: (v: string) => void; limit?: string }) {
  const quick = [2, 4, 7].map(plus).filter((x) => !limit || x <= limit), [other, setOther] = useState(!!value && !quick.includes(value) && value !== limit);
  if (limit && !quick.length) quick.push(limit);
  return <fieldset><legend>{label}</legend><div className="chips">{quick.map((x) => <button key={x} type="button" aria-pressed={!other && value === x} onClick={() => { setOther(false); set(x); }}>{shortDate(x)}</button>)}<button type="button" aria-pressed={other} onClick={() => setOther(true)}>Another day</button></div>
    {other && <label className="field"><span className="sr">{label}</span><input type="date" required min={today()} max={limit || undefined} value={value} onChange={(e) => set(e.currentTarget.value)} /></label>}</fieldset>;
}
/** Optional extras stay folded until someone wants them. */
export function Note({ label, open, value, set, max = 280 }: { label: string; open: string; value: string; set: (v: string) => void; max?: number }) {
  const [on, setOn] = useState(!!value);
  return on ? <label className="field">{label}<textarea rows={2} maxLength={max} value={value} onChange={(e) => set(e.currentTarget.value)} /></label> : <button type="button" className="inline" onClick={() => setOn(true)}>{open}</button>;
}

/** Who ranked it where, in words. */
export function Places({ x, days }: { x: Ranked; days: boolean }) {
  const at = (n: number) => x.people.filter((p) => p.at === n).map((p) => p.person), rest = x.people.filter((p) => p.at > 2).map((p) => p.person);
  return <><Faces l={x.people.map((p) => p.person)} />{x.people.length === 0 ? <small>{days ? "Nobody yet" : "No votes yet"}</small> : <small className="places">{PLACE.map((t, n) => at(n).length > 0 && <span key={t}><b>{t}</b> {names(at(n))}</span>)}{rest.length > 0 && <span><b>Also free</b> {names(rest)}</span>}</small>}</>;
}
export const Score = ({ x, days }: { x: Ranked; days: boolean }) => <strong aria-label={days ? `${x.people.length} can come` : `${x.points} points`}>{days ? x.people.length : x.points}<small>{days ? "can come" : x.points === 1 ? "point" : "points"}</small></strong>;
/** Tap in order: the first tap is your favorite. Tap again to take one off, and the rest move up. */
export const reorder = (l: string[], id: string) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
const isDay = (id: string) => /^\d{4}-\d\d-\d\d$/.test(id);
export const RankRow = ({ id, list, label, note, onTap }: { id: string; list: string[]; label: string; note?: string; onTap: () => void }) => {
  const at = list.indexOf(id);
  return <button type="button" className="rank" aria-pressed={at >= 0} aria-label={`${label}${at >= 0 ? `, ${PLACE[at] ?? "also works"}` : ""}`} onClick={() => { onTap(); if (at < 0 && isDay(id)) cheer([id]); }}><span><b>{label}</b>{isDay(id) && <Mark date={id} />}{note && <small>{note}</small>}</span><i aria-hidden="true">{at < 0 ? "" : PLACE[at] ?? "✓"}</i></button>;
};

/** When we're asking about a lot of days, a calendar beats a long list. Tap in order, same as the list. */
export function RankGrid({ dates, list, marked, onTap }: { dates: string[]; list: string[]; marked: string[]; onTap: (x: string) => void }) {
  return <>{[...new Set(dates.map((x) => x.slice(0, 7)))].map((m) => { const last = new Date(Number(m.slice(0, 4)), Number(m.slice(5)), 0).getDate(); return (
    <section key={m} className="calbox"><h2>{monthName(m)}</h2><div className="grid">{["S", "M", "T", "W", "T", "F", "S"].map((x, i) => <span key={i} className="dow" aria-hidden="true">{x}</span>)}
      {Array.from({ length: last }, (_, i) => { const x = iso(m, i + 1), at = list.indexOf(x), ask = dates.includes(x); return <button key={x} type="button" className={"day rday" + (at >= 0 && at < 3 ? " placed" : "") + (specialOn(x).length ? " special" : "")} style={i === 0 ? { gridColumnStart: weekday(x) + 1 } : undefined} disabled={!ask} aria-pressed={at >= 0} aria-label={`${longDate(x)}${specialOn(x).map((y) => `, ${specialName(y)}`).join("")}${at >= 0 ? `, ${PLACE[at] ?? "also works"}` : ""}`} onClick={() => { onTap(x); if (at < 0) cheer([x]); }}><Badge date={x} /><b>{i + 1}</b><small>{at < 0 ? (marked.includes(x) ? "free" : "") : PLACE[at] ?? "✓"}</small></button>; })}</div><Specials month={m} /></section>); })}</>;
}

/** One outing in a list. The bright tag means it's waiting on you. */
export function EventRow({ r, sub, tag, onClick }: { r: Round; sub: ComponentChildren; tag?: string; onClick: () => void }) {
  const id = r.result?.option ?? (r.options.length === 1 ? r.options[0] : ""), treat = r.result?.treat ?? r.treat;
  return <li><button type="button" className={"event" + (tag ? " needs" : "")} onClick={onClick}><span className="art">{id ? <Art id={id} /> : <span className="leaf" aria-hidden="true">{monthName(r.month).slice(0, 3)}</span>}</span><span className="words"><b>{eventName(r)}</b><span>{sub}</span>{treat && id && <strong>It’s on {treat}</strong>}{tag && <em>{tag}</em>}</span><svg className="go" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" /></svg></button></li>;
}
