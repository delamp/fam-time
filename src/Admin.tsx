import type { ComponentChildren } from "preact";
import { useEffect, useState, type FormEvent } from "react";
import { fullOf, DINNERS, HOUSES, OUTINGS, PEOPLE, PLACE, dayWords, ranked, weekday, bestDays, clock, decided, everyone, faceOf, homeOf, iso, longDate, lookNow, monthName, nextMonths, outing, seasonIndex, seasonLook, shortDate, style, today, wearer, type AdminState, type Answer, type PersonLink, type Round, type Style, together, eventName, type AdminEv } from "./data";
import { Plan } from "./Family";
import { Face, ICONS, Icon, IconGrid } from "./Face";
import { Art } from "./Art";
import { back, go } from "./nav";
import { ApiError, cheer, HOME, Loading, Sure, api, changeCount, names, ownLink, resultText, say, shareText, store, useAct, useSaved } from "./shared";
import { Also, Customize, Mark, Specials, By, Dock, Going, Hero, MonthBar, MonthGrid, Note, Places, RankGrid, RankRow, Roster, Row, Score, TabBar, reorder, soon, EventRow } from "./Ui";

type Run = (body: Record<string, unknown>, done?: string) => Promise<boolean>;
/** Inside one outing, answers and votes are that outing's own. */
type Scoped = AdminState & { answers: Answer[]; votes: Answer[] };
type Page = { s: Scoped; run: Run; busy: boolean };
/** A page inside one outing. The outing's id rides along after the @. */
const inside = (r: Round, page: string) => void go("manage", `${page}@${r.id}`);

/** What the person sees while each thing is happening. */
const DOING: Record<string, string> = {
  setup: "Saving your passcode…", login: "Signing you in…", create: "Setting up the month…", setdate: "Starting the vote…", skip: "Skipping the month…",
  close: "Closing…", reopen: "Opening it again…", backtodates: "Going back to dates…", delete: "Deleting…", enter: "Saving their answer…", unvote: "Removing their answer…",
  post: "Posting the plan…", newcode: "Making a new link…", passcode: "Changing your passcode…", setface: "Changing the icon…", look: "Changing it for everyone…",
};
// What we knew a moment ago, so coming back to this tab is instant.
let last: AdminState | null = null;

export function AdminPage({ s: at }: { s: string }) {
  const [s, setState] = useState<AdminState | null>(last), [mode, setMode] = useState<"load" | "login" | "setup" | "in">(last ? "in" : "load");
  const [key, setKey] = useState(""), [pass, setPass] = useState(""), [again, setAgain] = useState(""), [error, setError] = useState("");
  const { busy, act } = useAct();
  const setS = (x: AdminState | null) => { last = x; setState(x); if (x && !store.get("fam-code") && x.links[0]) store.set("fam-code", x.links[0].code); };
  useEffect(() => {
    const k = new URLSearchParams(location.hash.slice(1)).get("setup") ?? "";
    if (k) { setKey(k); setMode("setup"); return; }
    if (!store.get("fam-token")) { setMode("login"); return; }
    api<AdminState>({ action: "admin" }).then((x) => { setS(x); setMode("in"); }).catch((e: ApiError) => { if (e.code === "signin" || !last) setMode("login"); if (e.code !== "signin") setError(e.message); });
  }, []);
  const run: Run = async (body, done = "") => {
    setError("");
    return act(DOING[String(body.action)] ?? "Saving…", async () => {
      try { setS(await api<AdminState>(body)); setMode("in"); return done; }
      catch (e) {
        const x = e as ApiError;
        if (x.code === "signin") setMode("login");
        if (x.code === "used") { history.replaceState(null, "", "#admin"); setMode("login"); }
        if (mode !== "in") setError(x.message);
        throw x;
      }
    });
  };
  // Show the newest answers when you come back to the page.
  useEffect(() => {
    if (mode !== "in") return;
    const f = () => { const before = changeCount(); if (document.visibilityState === "visible" && before % 2 === 0) api<AdminState>({ action: "admin" }).then((x) => { if (changeCount() === before) setS(x); }).catch(() => {}); };
    document.addEventListener("visibilitychange", f);
    const t = setInterval(f, 45000);
    return () => { document.removeEventListener("visibilitychange", f); clearInterval(t); };
  }, [mode]);
  async function enter(e: FormEvent) {
    e.preventDefault();
    if (mode === "setup") {
      if (pass !== again) return setError("Those don’t match. Type the same passcode twice.");
      if (await run({ action: "setup", key, pass }, "You’re all set.")) history.replaceState(null, "", "#admin");
    } else await run({ action: "login", pass });
    setPass(""); setAgain("");
  }
  const Bar = <TabBar tab="manage" me={Object.values(s?.links ?? []).find((x) => x.code === store.get("fam-code"))?.person ?? ""} manage={true} />;
  if (mode === "load") return <><Hero title="Manage" /><main className="page"><Loading text="Getting the latest answers…" /></main></>;
  if (mode !== "in" || !s) return (
    <><Hero title={mode === "setup" ? "Choose your passcode" : "Sign in to manage"} sub={mode === "setup" ? "Only people with this passcode can see answers and post plans. Use at least 6 characters." : "This part is just for whoever plans the outings."} />
      <main className="page"><form onSubmit={(e) => void enter(e)}>
        <label className="field">Passcode<input type="password" value={pass} onChange={(e) => setPass(e.currentTarget.value)} autoComplete={mode === "setup" ? "new-password" : "current-password"} /></label>
        {mode === "setup" && <label className="field">Type it again<input type="password" value={again} onChange={(e) => setAgain(e.currentTarget.value)} autoComplete="new-password" /></label>}
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy || !pass}>{busy ? <><i className="spin" />One moment…</> : mode === "setup" ? "Save passcode" : "Sign in"}</button></form>
        {mode === "login" && <p className="hint">Forgot it? Open your Google Sheet and use the Fam Time menu to reset it.{store.get("fam-code") && <> Not planning anything? <a href={`#${store.get("fam-code")}`}>Go to my page</a></>}</p>}</main></>
  );
  const cut = at.lastIndexOf("@"), path = cut < 0 ? at : at.slice(0, cut), ev = cut < 0 ? undefined : s.events.find((x) => x.round.id === at.slice(cut + 1)), r = ev?.round;
  const p: Page = { s: { ...s, answers: ev?.answers ?? [], votes: ev?.votes ?? [] }, run, busy }, live = !!r && (r.stage === "dates" || r.stage === "vote"), [page, arg = ""] = path.split(":"), rest = path.slice(page.length + 1);
  const body = page === "people" ? <People {...p} /> : page === "person" && everyone().includes(arg) ? <Person key={arg} who={arg} {...p} /> : page === "look" ? <Look {...p} /> : page === "icons" ? <IconList {...p} />
    : page === "passcode" ? <Passcode {...p} onOut={() => { store.set("fam-token", ""); setS(null); setMode("login"); void go("manage"); }} />
    : page === "plan" ? <Start step={arg} {...p} /> : !r ? null
    : page === "event" ? (live ? <Live key={r.id + r.stage} r={r} {...p} /> : <Settled key={r.id} r={r} {...p} />)
    : page === "vote" && r.stage === "dates" && !r.options.length ? <StartVote key={arg} date={arg} r={r} {...p} />
    : page === "post" && live ? <Post key={rest} date={rest.slice(0, 10)} option={rest.slice(11)} r={r} {...p} /> : page === "more" ? <More r={r} {...p} /> : page === "treat" && (decided(r) || r.result) ? <Treat key={r.id} r={r} {...p} /> : page === "days" && r.stage === "dates" ? <Days key={r.id} r={r} {...p} /> : null;
  return <><div inert={busy} aria-busy={busy}>{body ?? <ManageHome {...p} />}</div>{!(body && ["plan", "vote", "post", "days", "treat"].includes(page)) && Bar}</>;
}

const waitingOn = (l: Answer[]) => everyone().filter((h) => !l.some((v) => v.person === h));
/** The message that goes with the answer we're waiting for. */
const askText = (r: Round) => { const m = monthName(r.month), set = decided(r), by = shortDate(r.deadline);
  return r.stage === "vote" ? `Fam Time is on for ${longDate(r.date)}! Rank your top three things to do by ${by}:` : together(r) ? `Fam Time: let’s plan our ${m} outing! Tap the days that work and rank your top three places by ${by}:` : `Fam Time: ${set ? `we’re doing ${outing(set).name} in ${m}!${r.treat ? ` It’s on ${r.treat}.` : ""}` : `are we doing something in ${m}?`} Tap the days that work for you, favorite first, by ${by}:`; };
const invite = (x: PersonLink) => `Hey ${x.person}! This is your own link to Fam Time, where we pick what we’re doing next. Tap it and follow the steps to put it on your phone: ${ownLink(x.code)}`;
const LOOKS = { christmas: "Christmas", winter: "Winter", base: "Everyday" };
const Person1 = (p: string) => void go("manage", "person:" + p);

/** Where one outing stands, in a few words. */
const evState = (x: AdminEv) => { const r = x.round, n = (r.stage === "vote" ? x.votes : x.answers).length;
  return r.result ? `Set for ${shortDate(r.result.date)}, ${clock(r.result.time)}` : r.stage === "skipped" ? "Skipped" : `${r.stage === "vote" ? `Voting for ${shortDate(r.date)}` : together(r) ? "Picking a day and a place" : "Picking a day"}. ${n} of ${everyone().length} have answered.${r.open ? "" : " Closed."}`; };
/** Everyone has answered, or time is up: now it's on whoever runs things. */
const evReady = (x: AdminEv) => { const r = x.round; return (r.stage === "dates" || r.stage === "vote") && (!r.open || !waitingOn(r.stage === "vote" ? x.votes : x.answers).length); };

/** Every outing that's still ahead, and a way to start the next one. */
function ManageHome({ s }: Page) {
  const inn = s.links.filter((x) => x.at).map((x) => x.person), list = s.events, fresh = !list.length && !s.past.length, name = s.first ? outing(s.first.outing).name : "";
  const Menu = (
    <ul className="menu">
      <Row title="The family" sub={inn.length === everyone().length ? "Everyone’s in" : `${inn.length} of ${everyone().length} have opened their link`} icon={<Pic d="M8.500 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20q.5-6 6-6t6 6M15.500 11a3 3 0 1 0 0-6M17 14.500q4 .5 4.500 5.500" />} onClick={() => void go("manage", "people")} />
      <Row title="Theme and icons" sub={`${LOOKS[lookNow()]} is on`} icon={<Pic d="M12 3.500l2.500 5.500 6 .7-4.500 4 1.300 6L12 16.700 6.700 19.700l1.300-6-4.500-4 6-.7z" />} onClick={() => void go("manage", "look")} />
      <Row title="Passcode" sub="Change it or sign out" icon={<Pic d="M6 11h12v9H6zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11" />} onClick={() => void go("manage", "passcode")} />
    </ul>
  );
  if (list.length) { const n = list.filter(evReady).length; return (
    <><Hero title="Your outings" sub={n ? `${n === 1 ? "One is" : `${n} are`} ready for you to decide.` : "Tap one to see answers or change it."} />
      <main className="page"><ul className="events">{list.map((x) => <EventRow key={x.round.id} r={x.round} sub={evState(x)} tag={evReady(x) ? "Ready to decide" : ""} onClick={() => inside(x.round, "event")} />)}</ul>
        <button className="btn primary" onClick={() => void go("manage", "plan:1")}>Plan the next outing</button>
        <section><h2>Everything else</h2>{Menu}</section></main></>
  ); }
  return (
    <><Hero title={fresh ? "Let’s get this started" : "Ready for the next one?"} sub={fresh ? "Two things to do, and the app walks you through both." : ""} />
      <main className="page">
        {fresh && inn.length < everyone().length && <section className="panel"><h2>1. Get everyone in</h2><p>Text each person their own link. {inn.length ? `${inn.length} of ${everyone().length} are in so far.` : "Nobody has opened theirs yet."}</p><Roster done={inn} onTap={Person1} word="opened their link" /><button className="btn primary" onClick={() => void go("manage", "people")}>Send the links</button></section>}
        <section className="panel"><h2>{fresh && inn.length < everyone().length ? "2. " : ""}{fresh && name ? `Find a day for ${name}` : "Plan an outing"}</h2><p>{fresh && name ? "The outing is picked. All that’s left is a day that works." : "Pick some days, ask the family, then get it booked."}</p>
          <button className={fresh && inn.length < everyone().length ? "btn" : "btn primary"} onClick={() => void go("manage", "plan:1")}>Start planning</button></section>
        {Menu}</main></>
  );
}
/** The things you can change about one outing. */
const EventMenu = ({ r }: { r: Round }) => (
  <ul className="menu">
    {(decided(r) || r.result) && <Row title="Who’s paying" sub={(r.result?.treat ?? r.treat) ? `It’s on ${r.result?.treat ?? r.treat}` : "Each house covers its own"} icon={<Pic d="M3 7h18v11H3zM3 11h18M7 15h4" />} onClick={() => inside(r, "treat")} />}
    {r.stage === "dates" && <Row title="Add or remove days" sub={`${r.dates.length} ${r.dates.length === 1 ? "day" : "days"} to pick from`} icon={<Pic d="M4 5.500h16V20H4zM4 10h16M8.500 3v4M15.500 3v4M12 12.500v5M9.500 15h5" />} onClick={() => inside(r, "days")} />}
    <Row title={r.stage === "posted" ? "Change or delete this plan" : `Change or delete ${monthName(r.month)}`} sub={r.stage === "posted" ? "Pick another day, start over" : "Deadline, skip it, start over"} icon={<Pic d="M4 20l1-5L16.500 3.500l4 4L9 19zM14 6l4 4" />} onClick={() => inside(r, "more")} />
  </ul>
);
/** The plan is posted, or the month is skipped. */
function Settled({ r }: Page & { r: Round }) {
  return r.result ? (
    <><Hero up="manage" title={`${outing(r.result.option).name} is set`} sub={`${longDate(r.result.date)}, ${clock(r.result.time)}`} />
      <main className="page"><Also date={r.result.date} /><Going id={r.result.option} treat={r.result.treat} /><section className="panel"><h2>Let everyone know</h2><p>The plan is in the app. A text makes sure nobody misses it.</p>
        <button className="btn primary" onClick={() => void shareText(`${resultText(r.result!)} Details: ${HOME}`)}>Text the plan</button></section><EventMenu r={r} /></main></>
  ) : (
    <><Hero up="manage" title={`We’re skipping ${monthName(r.month)}`} sub="The family can see that." /><main className="page"><button className="btn primary" onClick={() => inside(r, "more")}>Never mind, find a day for {monthName(r.month)}</button></main></>
  );
}
const Pic = ({ d }: { d: string }) => <svg className="pic" viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** While answers come in: who's in, what's winning, and one button to move on. */
function Live({ r, s, busy }: Page & { r: Round }) {
  const finding = r.stage === "dates", both = together(r), set = finding ? decided(r) : "", m = monthName(r.month), list = finding ? s.answers : s.votes, waiting = waitingOn(list);
  const [day, setDay] = useState(finding ? "" : r.date), [place, setPlace] = useState(set), [all, setAll] = useState(false), [every, setEvery] = useState(false);
  const cant = finding ? [] : s.answers.filter((v) => !v.dates.includes(r.date)).map((v) => v.person), picked = both ? !!(day && place) : finding ? !!day : !!place;
  const Choices = ({ days }: { days: boolean }) => { const pick = days ? day : place, setPick = days ? setDay : setPlace, order = ranked(days ? r.dates : r.options, list, days); return (
    <section><h2>{days ? "Tap the day we’re going with" : "Tap the outing we’re going with"}</h2>
      <div className="choices" role="radiogroup">{order.filter((x, i) => (days ? all : every) || order.length <= 8 || i < 6 || x.id === pick).map((x) => { const o = x.id, no = days ? list.filter((v) => !v.dates.includes(o)).map((v) => v.person) : []; return (
        <button key={o} type="button" role="radio" aria-checked={pick === o} className={x.top ? "top" : ""} onClick={() => { setPick(pick === o ? "" : o); if (days && pick !== o) cheer([o]); }}>
          {!days && <Art id={o} />}<span><b>{days ? longDate(o) : outing(o).name}</b>{days && <Mark date={o} />}<Places x={x} days={days} />{no.length > 0 && x.people.length > 0 && <small>Can’t: {names(no)}</small>}</span><Score x={x} days={days} /></button>); })}</div>
      {!(days ? all : every) && order.length > 8 && <button type="button" className="btn" onClick={() => (days ? setAll : setEvery)(true)}>Show all {order.length} {days ? "days" : "places"}</button>}
      {list.length > 0 && <p className="hint">{days ? "The day the most people can make is on top. Rankings break a tie." : "First choice is 3 points, second is 2, third is 1."}</p>}
      {!days && cant.length > 0 && <p className="hint">{names(cant)} can’t make {shortDate(r.date)}.</p>}</section>); };
  const word = finding ? "answered" : "voted";
  return (
    <><Hero up="manage" title={waiting.length ? `${list.length} of ${everyone().length} have ${word}` : `Everyone has ${word}!`} sub={`${both ? `Finding a day and a place for ${m}` : finding ? `Finding a day in ${m}` : `Voting for ${shortDate(r.date)}`}. ${r.open ? `Open until ${shortDate(r.deadline)}.` : "It’s closed now."}`}><Roster done={list.map((v) => v.person)} onTap={Person1} word={word} /></Hero>
      <main className="page">
        {r.open && waiting.length > 0 && <section><button className={list.length < everyone().length / 2 && !picked ? "btn primary" : "btn"} onClick={() => void shareText(`${askText(r)} ${HOME}`)}>{list.length ? "Text the group a reminder" : "Text the family group"}</button><p className="hint">Or tap a face to text just that person.</p></section>}
        {set && <Going id={set} treat={r.treat} />}
        {finding && Choices({ days: true })}{!set && r.options.length > 0 && Choices({ days: false })}
        {list.some((v) => v.note) && <section><h2>Notes</h2>{list.filter((v) => v.note).map((v) => <p key={v.person} className="said"><Face who={v.person} /><span><b>{v.person}</b> {v.note}</span></p>)}</section>}
        <EventMenu r={r} />
      </main>
      {(picked || (both && (day || place))) && <Dock><button className="btn primary" disabled={busy || !picked} onClick={() => inside(r, finding && !r.options.length ? `vote:${day}` : `post:${day}|${place}`)}>{!picked ? (day ? "Now tap a place" : "Now tap a day") : both ? `Go with ${outing(place).name}, ${shortDate(day)}` : `Go with ${finding ? shortDate(day) : outing(place).name}`}</button></Dock>}
    </>
  );
}

/** Add a whole set of days in one tap. */
function Quick({ month, on, set }: { month: string; on: string[]; set: (l: string[]) => void }) {
  const all = Array.from({ length: new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate() }, (_, i) => iso(month, i + 1)).filter((x) => x >= today());
  const chip = (label: string, l: string[]) => { const full = l.length > 0 && l.every((x) => on.includes(x)); return <button type="button" aria-pressed={full} onClick={() => { if (!full) cheer(l.filter((x) => !on.includes(x))); set(full ? on.filter((x) => !l.includes(x)) : [...new Set([...on, ...l])]); }}>{label}</button>; };
  return <div className="chips">{chip("Every Saturday", all.filter((x) => weekday(x) === 6))}{chip("Every Sunday", all.filter((x) => weekday(x) === 0))}{chip("Every day", all)}{on.length > 0 && <button type="button" onClick={() => set([])}>Clear</button>}</div>;
}
/** Add or take away days without starting the month over. */
function Days({ r, s, run, busy }: Page & { r: Round }) {
  const [on, setOn] = useState(r.dates), gone = r.dates.filter((x) => !on.includes(x)), added = on.filter((x) => !r.dates.includes(x)), hit = s.answers.filter((v) => v.dates.some((x) => gone.includes(x))).map((v) => v.person);
  return (
    <><Hero up="manage" title={`Which days in ${monthName(r.month)}?`} sub="Tap to add a day or take one away. Answers you already have are kept." />
      <main className="page"><section className="calbox"><MonthGrid month={r.month} on={on.filter((x) => x.startsWith(r.month)).map((x) => Number(x.slice(8)))} tap={(d) => { const x = iso(r.month, d); setOn(on.includes(x) ? on.filter((y) => y !== x) : [...on, x]); }} free={s.free} /><Quick month={r.month} on={on} set={setOn} /><Specials month={r.month} /></section>
        {hit.length > 0 && <p className="hint">{names(hit)} picked a day you’re taking away. That day comes off their answer.</p>}
        {added.length > 0 && s.answers.length > 0 && <p className="hint">{names(s.answers.map((v) => v.person))} already answered. Text them to look at the new days.</p>}</main>
      <Dock bar={false}><button className="btn primary" disabled={busy || !on.length || (!gone.length && !added.length)} onClick={() => void run({ action: "setdates", roundId: r.id, dates: [...on].sort() }, "The days are updated.").then((ok) => { if (ok) back("manage"); })}>{!on.length ? "Tap at least one day" : gone.length || added.length ? `Save ${on.length} ${on.length === 1 ? "day" : "days"}` : "Nothing changed yet"}</button></Dock></>
  );
}

/** Starting a month: what, which days, and by when. One question at a time. */
function Start({ step, s, run, busy }: Page & { step: string }) {
  const plan = s.first, all = nextMonths(12), last = s.events.reduce((a, x) => (x.round.month > a ? x.round.month : a), "");
  const [pick, setPick] = useSaved("fam-new-pick", plan?.outing ?? ""), [other, setOther] = useSaved("fam-new-other", ""), [note, setNote] = useSaved("fam-new-note", plan?.note ?? "");
  const [month, setMonth] = useSaved("fam-new-month", all.find((x) => x > last && x > all[0]) ?? all[1]), [days, setDays] = useSaved<string[]>("fam-new-days", []), [by, setBy] = useSaved("fam-new-by", "");
  const at = Math.max(0, all.indexOf(month)), dates = days.filter((x) => x.startsWith(all[at]) && x >= today()).sort(), what = pick === "other" ? "custom:" + other.trim() : pick;
  const [treat, setTreat] = useSaved("fam-new-treat", plan?.treat ?? "");
  const [opts, setOpts] = useSaved<string[]>("fam-new-opts", []), [custom, setCustom] = useState("");
  const [voting, setVoting] = useState(!pick), limit = dates[0] ?? "", until = by && by >= today() && (!limit || by <= limit) ? by : soon(limit), m = monthName(all[at]);
  const free = s.free, best = bestDays(free, all[at]).slice(0, 3);
  const tap = (d: number) => { const x = iso(all[at], d); if (days.includes(x)) setDays(days.filter((y) => y !== x)); else setDays([...days, x]); };
  if (step === "2") return (
    <><Hero up="manage" title="Which days could work?" sub="Tap as many as you like. The family will tell you which ones they can make." />
      <main className="page"><section className="calbox"><MonthBar month={all[at]} first={at === 0} last={at === all.length - 1} onMove={(n) => setMonth(all[at + n])} /><MonthGrid month={all[at]} on={dates.map((x) => Number(x.slice(8)))} tap={tap} free={free} /><Quick month={all[at]} on={dates} set={(l) => setDays([...days.filter((x) => !x.startsWith(all[at])), ...l])} /><Specials month={all[at]} /></section>
        <p className="hint">{best.length ? `The small number is how many people are free. Best so far: ${names(best.map((x) => `${shortDate(x.date)} (${x.people.length})`))}.` : <>Nobody has marked {m} on the family calendar yet. <button type="button" className="inline" onClick={() => void shareText(`Fam Time: can everybody mark the days you’re free in ${m}? Open the app and tap Calendar. ${HOME}`)}>Text the group to ask</button></>}</p></main>
      <Dock bar={false}><button className="btn primary" disabled={!dates.length} onClick={() => void go("manage", "plan:3")}>{dates.length ? `Next, with ${dates.length} ${dates.length === 1 ? "day" : "days"}` : "Tap at least one day"}</button></Dock></>
  );
  if (step === "3" && dates.length) return (
    <><Hero up="manage" title="When do you need answers?" sub={`You’re asking about ${dayWords(dates, names)}.`} />
      <main className="page">{!pick && opts.length > 0 && <p>They’ll also rank their top three from {opts.length > 6 ? `${opts.length} places` : names(opts.map((x) => outing(x).name))}.</p>}{pick && <><Going id={what} treat={treat} /><Payer value={treat} set={setTreat} /></>}<By label="Answer by" value={until} set={setBy} limit={limit} />
        <Note label="Message to everyone" open="Add a message" value={note} set={setNote} max={400} /></main>
      <Dock bar={false}><button className="btn primary" disabled={busy} onClick={() => void run({ action: "create", month: all[at], dates, deadline: until, note, pick: pick ? what : "", options: pick ? [] : opts, treat: pick ? treat : "" }, "It’s live. Now text the family.").then((ok) => { if (ok) { ["pick", "other", "note", "month", "days", "by", "treat", "opts"].forEach((x) => store.set("fam-new-" + x, "")); void go("manage"); } })}>Ask the family</button><p className="hint">Nobody gets a message until you text them.</p></Dock></>
  );
  const ready = voting ? opts.length > 2 : (pick === "other" ? other.trim().length > 1 : !!pick);
  return (
    <><Hero up="manage" title="What are we doing?" sub={plan && pick === plan.outing && !voting ? plan.note : ""} />
      <main className="page"><div className="two" role="radiogroup"><button type="button" role="radio" aria-checked={!voting} onClick={() => setVoting(false)}><b>We already know</b><small>Skip the vote</small></button><button type="button" role="radio" aria-checked={voting} onClick={() => setVoting(true)}><b>Let the family vote</b><small>Days and places together</small></button></div>
        {!voting && <><Outings one on={pick ? [pick] : []} tap={(x) => setPick(x)} date={all[at] + "-15"} /><label className="outing"><input type="radio" name="o" checked={pick === "other"} onChange={() => setPick("other")} /><i className="blank" aria-hidden="true">+</i><span><b>Something else</b></span></label>
          {pick === "other" && <label className="field">What is it?<input maxLength={80} value={other} onChange={(e) => setOther(e.currentTarget.value)} /></label>}</>}
        {voting && <section><h2>Which places can they pick from?</h2><p>Tap at least 3, or as many as you like. Everyone ranks their top three while they pick their days.</p><Several opts={opts} setOpts={setOpts} custom={custom} setCustom={setCustom} date={all[at] + "-15"} />
          <button type="button" className="inline" onClick={() => { setPick(""); setOpts([]); void go("manage", "plan:2"); }}>Just ask for days, and pick places later</button></section>}</main>
      <Dock bar={false}><button className="btn primary" disabled={!ready} onClick={() => { if (voting) setPick(""); void go("manage", "plan:2"); }}>{ready ? "Next, pick some days" : voting ? `Pick ${3 - opts.length} more` : "Tap an outing"}</button></Dock></>
  );
}

function Outings({ on, tap, date, one }: { on: string[]; tap: (id: string) => void; date: string; one?: boolean }) {
  const si = seasonIndex(date), rank = (s: string) => "BG-".indexOf(s[si]), fit = (s: string) => ["Best now", "Good now", "Off season"][rank(s)];
  // What's already picked stays on top.
  const order = [...OUTINGS].sort((a, b) => (one ? Number(on.includes(b.id)) - Number(on.includes(a.id)) : 0) || rank(a.seasons) - rank(b.seasons)), [first] = useState(order.map((x) => x.id)), [all, setAll] = useState(false);
  const list = first.map((id) => outing(id)), show = all ? list : list.slice(0, 6);
  return <div className="outings">{[...show, ...list.filter((x) => on.includes(x.id) && !show.includes(x))].map((x) => <label key={x.id} className="outing"><input type={one ? "radio" : "checkbox"} name="o" checked={on.includes(x.id)} onChange={() => tap(x.id)} /><Art id={x.id} /><span><b>{x.name}</b><i>{fit(x.seasons)}, {x.kid.toLowerCase()}</i></span></label>)}
    {!all && <button type="button" className="inline" onClick={() => setAll(true)}>Show all {list.length} outings</button>}</div>;
}

/** Choose three or more places, plus anything that isn't in the book. */
function Several({ opts, setOpts, custom, setCustom, date }: { opts: string[]; setOpts: (x: string[]) => void; custom: string; setCustom: (x: string) => void; date: string }) {
  const tap = (id: string) => setOpts(opts.includes(id) ? opts.filter((x) => x !== id) : [...opts, id]);
  const chip = (label: string, l: string[]) => { const full = l.every((x) => opts.includes(x)); return <button type="button" aria-pressed={full} onClick={() => setOpts(full ? opts.filter((x) => !l.includes(x)) : [...new Set([...opts, ...l])])}>{label}</button>; };
  return (
    <><div className="chips">{chip(`All ${OUTINGS.length}`, OUTINGS.map((x) => x.id))}{chip(`The ${OUTINGS.filter((x) => x.group === "fam").length} family ones`, OUTINGS.filter((x) => x.group === "fam").map((x) => x.id))}{opts.length > 0 && <button type="button" onClick={() => setOpts([])}>Clear</button>}</div>
      <Outings on={opts} tap={tap} date={date} />
      {opts.filter((x) => x.startsWith("custom:")).map((x) => <p key={x} className="own"><b>{x.slice(7)}</b><button type="button" className="inline" onClick={() => tap(x)}>Remove</button></p>)}
      <div className="add"><label className="field">Something else<input maxLength={80} value={custom} onChange={(e) => setCustom(e.currentTarget.value)} /></label><button type="button" className="btn" disabled={custom.trim().length < 2} onClick={() => { tap("custom:" + custom.trim()); setCustom(""); }}>Add it</button></div></>
  );
}
function StartVote({ date, r, run, busy }: Page & { date: string; r: Round }) {
  const k = `fam-set-${r.id}`, [opts, setOpts] = useSaved<string[]>(k + "o", []), [by, setBy] = useState(soon(date)), [note, setNote] = useSaved(k + "n", ""), [custom, setCustom] = useState("");
  return (
    <><Hero up="manage" title="What should they vote on?" sub={`For ${longDate(date)}. Pick at least 3, or as many as you like.`} />
      <main className="page"><section><Several opts={opts} setOpts={setOpts} custom={custom} setCustom={setCustom} date={date} /></section>
        <By label="Vote by" value={by} set={setBy} limit={date} /><Note label="Message on the ballot" open="Add a message" value={note} set={setNote} max={400} /></main>
      <Dock bar={false}><button className="btn primary" disabled={busy || opts.length < 3 || !by} onClick={() => void run({ action: "setdate", roundId: r.id, date, options: opts, deadline: by, note }, "The vote is live. Now text the family.").then((ok) => { if (ok) back("manage"); })}>{opts.length < 3 ? `Pick ${3 - opts.length} more` : `Start the vote with ${opts.length}`}</button></Dock></>
  );
}

/** The last look before the family sees it. Everything is filled in already. */
const Payer = ({ value, set }: { value: string; set: (x: string) => void }) => <label className="field">Who’s paying?<select value={value} onChange={(v) => set(v.currentTarget.value)}><option value="">Each house covers its own</option>{[...PEOPLE.map(names), ...everyone()].map((p) => <option key={p} value={p}>It’s on {p}</option>)}</select></label>;
/** Say who's paying before the plan is posted, so the family sees it while they pick days. */
function Treat({ r, run, busy }: Page & { r: Round }) {
  const id = r.result?.option ?? decided(r), was = r.result?.treat ?? r.treat ?? "", [w, setW] = useState(was);
  return (
    <><Hero up="manage" title="Who’s paying?" sub="If someone’s covering everybody, the family sees a “Paid for!” stamp." />
      <main className="page"><Going id={id} treat={w} /><Payer value={w} set={setW} /></main>
      <Dock bar={false}><button className="btn primary" disabled={busy || w === was} onClick={() => void run({ action: "treat", roundId: r.id, treat: w }, w ? `Stamped. It’s on ${w}.` : "The stamp is off.").then((ok) => { if (ok) back("manage"); })}>{w === was ? "Nothing changed yet" : "Save"}</button></Dock></>
  );
}
function Post({ date, option, r, s, run, busy }: Page & { date: string; option: string; r: Round }) {
  const x = outing(option);
  const [t, setT] = useState(x.meet), [e, setE] = useState(""), [n, setN] = useState(""), [k, setK] = useState(s.links[0]?.person ?? ""), [w, setW] = useState(r.treat || "");
  const list = DINNERS[x.area] ?? [];
  return (
    <form onSubmit={(v) => { v.preventDefault(); void run({ action: "post", roundId: r.id, option, date, time: t, dinner: e, note: n, booker: k, treat: w }, "Posted. Now text the family.").then((ok) => { if (ok) back("manage"); }); }}>
      <Hero up="manage" title="One last look" sub={`${x.name}, ${longDate(date)}`} />
      <main className="page"><Also date={date} />
        <label className="field">Meet there at<input type="time" required value={t} onChange={(v) => setT(v.currentTarget.value)} /></label>
        <label className="field">Who’s handling it?<select value={k} onChange={(v) => setK(v.currentTarget.value)}><option value="">Each house books its own</option>{everyone().map((p) => <option key={p} value={p}>{p}</option>)}</select></label>
        <Payer value={w} set={setW} />
        <fieldset><legend>Food after?</legend>{list.length > 0 && <div className="chips">{list.map((p) => <button type="button" key={p} aria-pressed={e === p} onClick={() => setE(e === p ? "" : p)}>{p}</button>)}</div>}<label className="field"><span className="sr">Somewhere else</span><input maxLength={90} placeholder="Somewhere else" value={list.includes(e) ? "" : e} onChange={(v) => setE(v.currentTarget.value)} /></label></fieldset>
        <Note label="Note to everyone" open="Add a note" value={n} set={setN} max={400} /></main>
      <Dock bar={false}><button className="btn primary" disabled={busy}>Post the plan</button></Dock></form>
  );
}

/** Everything you might need to undo, away from the everyday buttons. */
function More({ r, run }: Page & { r: Round }) {
  const m = monthName(r.month), only = !!decided(r) || r.result?.from === "dates", dates = r.stage === "dates", [d, setD] = useState(soon(dates || only ? "" : r.date));
  const done = (ok: boolean) => { if (ok) back("manage"); }, gone = (ok: boolean) => { if (ok) void go("manage"); };
  const Again = ({ title, text, label, action = "reopen" }: { title: string; text: string; label: string; action?: string }) => <section className="panel"><h2>{title}</h2><p>{text}</p><By label="New deadline" value={d} set={setD} limit={action === "reopen" && !dates && !only && r.stage !== "skipped" ? r.date : ""} /><button className="btn primary" onClick={() => void run({ action, roundId: r.id, deadline: d }, "It’s open.").then(done)}>{label}</button></section>;
  return (
    <><Hero up="manage" title={r.stage === "posted" ? "Change this plan" : `Change ${m}`} />
      <main className="page">
        {r.stage === "posted" ? Again({ title: only ? "Pick another day" : "Open the vote again", text: only ? "The plan comes down and the family can change their days. Their answers are kept." : "The plan comes down and the family can change their votes. Their votes are kept.", label: only ? "Take it down and pick again" : "Take it down and vote again" })
          : r.stage === "skipped" ? Again({ title: `Bring back ${m}`, text: "The family can pick days again.", label: "Ask for days again" })
          : Again({ title: "Change the deadline", text: r.open ? `It’s open until ${longDate(r.deadline)}.` : "It’s closed. A new deadline opens it again.", label: "Save the deadline" })}
        {r.stage === "vote" && Again({ title: "Change the day", text: "Go back to finding a day. Everyone’s days are kept, but the votes are cleared.", label: "Go back to finding a day", action: "backtodates" })}
        {r.open && <Sure label={dates ? "Stop taking days" : "Close voting early"} ask="Nobody will be able to answer after this. You can open it again." yes="Close it" onYes={() => void run({ action: "close", roundId: r.id }, "It’s closed.").then(done)} />}
        {dates && <Sure label={`Skip ${m}`} ask={`The family will see that we’re skipping ${m}. You can undo it.`} yes={`Skip ${m}`} onYes={() => void run({ action: "skip", roundId: r.id }, `Skipping ${m}.`).then(gone)} />}
        <Sure label={r.stage === "posted" ? "Delete this outing" : `Delete ${m}`} ask="This removes it and everyone’s answers. It can’t be undone." yes="Delete it for good" bad onYes={() => void run({ action: "delete", roundId: r.id }, "Deleted.").then(gone)} />
      </main></>
  );
}

const when = (t: number) => new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const seen = (x: PersonLink) => (x.at ? `${x.app ? "On their phone. " : ""}Last here ${when(x.at)}` : "Hasn’t opened it yet");
/** Grouped by house. Anyone who isn't in yet gets a one-tap text button. */
function People({ s }: Page) {
  const inn = s.links.filter((x) => x.at).length;
  return (
    <><Hero up="manage" title="The family" sub={inn === everyone().length ? "Everyone’s in." : "Text each person their own link. That’s how the app knows who’s who."} />
      <main className="page">{HOUSES.map((h, i) => <section key={h}><h2>{h}</h2><ul className="menu">{s.links.filter((x) => homeOf(x.person) === i).map((x) => <li key={x.person} className="person"><button type="button" className="rowbtn" onClick={() => Person1(x.person)}><Face who={x.person} /><span><b>{x.person}</b><small>{seen(x)}</small></span></button>{!x.at && <button type="button" className="btn primary small" aria-label={`Text ${x.person} their link`} onClick={() => void shareText(invite(x))}>Text link</button>}</li>)}</ul></section>)}</main></>
  );
}
/** One person's answer for one outing. */
function TheirAnswer({ who, x, many, run, busy }: { who: string; x: AdminEv; many: boolean; run: Run; busy: boolean }) {
  const r = x.round, finding = r.stage === "dates", both = together(r), old = (finding ? x.answers : x.votes).find((v) => v.person === who);
  const [show, setShow] = useState(false), [f, setF] = useState<string[]>(old?.picks ?? []), [d, setD] = useState<string[]>(old?.dates ?? []), top = old ? `${old.picks.map((y, i) => `${PLACE[i]}: ${outing(y).name}`).join(". ")}.` : "";
  const Rank = ({ days }: { days: boolean }) => <div className="dates">{days && r.dates.length > 8 ? <RankGrid dates={r.dates} list={d} marked={[]} onTap={(o) => setD(reorder(d, o))} /> : (days ? r.dates : r.options).map((o) => <RankRow key={o} id={o} list={days ? d : f} label={days ? longDate(o) : outing(o).name} onTap={() => (days ? setD(reorder(d, o)) : f.length < 3 || f.includes(o) ? setF(reorder(f, o)) : say("err", "Three is the most. Tap one to take it off first."))} />)}</div>;
  return (
    <section>{many && <h2>{eventName(r)}</h2>}
      {old && <p>{finding ? (old.dates.length ? `Can make ${names(old.dates.map(shortDate))}.` : `Can’t make any of the days in ${monthName(r.month)}.`) : ""}{(!finding || both) && old.picks.length > 0 && ` ${top}`}{old.note && ` “${old.note}”`}</p>}
      {!show ? <button className="btn" onClick={() => setShow(true)}>{old ? `Change ${who}’s answer` : `Answer for ${who}`}</button>
        : <form className="panel" onSubmit={(e) => { e.preventDefault(); void run({ action: "enter", roundId: r.id, person: who, picks: f, dates: d, note: old?.note ?? "" }, `${who}’s answer is saved.`).then((ok) => { if (ok) setShow(false); }); }}>
          <h2>{finding ? `Which days work for ${who}?` : `What are ${who}’s top three?`}</h2>{Rank({ days: finding })}
          {finding && <p className="hint">Tap them in order, favorite first. Leave them all blank if {who} can’t make it.</p>}
          {both && <><h2>{`What are ${who}’s top three?`}</h2>{Rank({ days: false })}</>}
          <button className="btn primary" disabled={busy || ((both ? d.length > 0 : !finding) && !f.length)}>Save {who}’s answer</button>
          {old && <button type="button" className="btn" onClick={() => void run({ action: "unvote", roundId: r.id, person: who }, `${who}’s answer is removed.`).then((ok) => { if (ok) { setShow(false); setF([]); setD([]); } })}>Remove it</button>}</form>}</section>
  );
}
/** One person: text them, answer for them, change their icon. */
function Person({ who, s, run, busy }: Page & { who: string }) {
  const x = s.links.find((y) => y.person === who)!, live = s.events.filter((y) => y.round.stage === "dates" || y.round.stage === "vote"), owed = live.filter((y) => y.round.open && !(y.round.stage === "dates" ? y.answers : y.votes).some((v) => v.person === who));
  const [show, setShow] = useState("");
  if (show === "fit") return <Customize id={fullOf(who)} title={`${who}’s look`} save={`Save ${who}’s look`} busy={busy} onSave={(y) => run({ action: "setface", person: who, face: y }, `${who}’s icon is changed.`).then((ok) => { if (ok) { setShow(""); scrollTo(0, 0); } return ok; })} onClose={() => { setShow(""); scrollTo(0, 0); }} />;
  return (
    <><Hero up="manage" face={who} title={who} sub={seen(x)} />
      <main className="page">
        {x.at === 0 ? <button className="btn primary" onClick={() => void shareText(invite(x))}>Text {who} the link</button> : owed.length > 0 && <button className="btn primary" onClick={() => void shareText(`${owed.length > 1 ? `Fam Time: we need your answers for ${names(owed.map((y) => eventName(y.round)))}. Open the app and tap each one:` : askText(owed[0].round)} ${ownLink(x.code)}`)}>Text {who} a reminder</button>}
        {live.map((y) => <TheirAnswer key={y.round.id + y.round.stage} who={who} x={y} many={live.length > 1} run={run} busy={busy} />)}
        {show !== "icon" ? <button className="btn" onClick={() => setShow("icon")}>Change {who}’s icon</button> : <section><h2>Pick an icon for {who}</h2><p className="hint">If someone else has it, they trade.</p><IconGrid ids={ICONS.map((y) => y.id)} who={who} onPick={(y) => void run({ action: "setface", person: who, face: y }, `${who}’s icon is changed.`).then((ok) => { if (ok) { setShow(""); scrollTo({ top: 0, behavior: "smooth" }); } })} /></section>}
        {show !== "icon" && <button className="btn" onClick={() => setShow("fit")}>Customize {who}’s icon</button>}
        <section><h2>{who}’s link</h2><div className="stack">{x.at > 0 && <button type="button" className="btn" onClick={() => void shareText(invite(x))}>Text it again</button>}
          <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(ownLink(x.code)).then(() => say("ok", `${who}’s link is copied.`)).catch(() => say("err", "Couldn’t copy it. Text it instead."))}>Copy it</button>
          <Sure label="Replace it" ask={`${who}’s link will stop working, and you’ll need to text a new one.`} yes="Replace it" onYes={() => void run({ action: "newcode", person: who }, `${who} has a new link. Text it to them.`)} /></div></section>
      </main></>
  );
}

/** Changes the colors, the decorations and everyone's hats, on every phone. */
function Look({ run }: Page) {
  const st = style(), now = seasonLook();
  const set = (season: Style["season"], name: string) => void run({ action: "look", ...st, season }, `${name} is on for everyone.`);
  const opt = (v: Style["season"], look: "base" | "christmas" | "winter", name: string, text: string) => (
    <button key={v} type="button" role="radio" aria-checked={st.season === v} onClick={() => st.season !== v && set(v, v === "auto" ? LOOKS[look] : name)}><i className="mini" data-theme={look} aria-hidden="true"><i /><i /></i><span><b>{name}</b><small>{text}</small></span></button>
  );
  return (
    <><Hero up="manage" title="Theme and icons" sub="A change here shows up on everyone’s phone." />
      <main className="page"><section><h2>Theme</h2><div className="themes" role="radiogroup">{opt("auto", now, "Follow the season", `Christmas in December, winter in January and February, everyday after that. It’s ${LOOKS[now]} right now.`)}{opt("christmas", "christmas", "Christmas", "Lights, ornaments and Santa hats")}{opt("winter", "winter", "Winter", "Snow, beanies and earmuffs")}{opt("base", "base", "Everyday", "The look from the book, no hats")}</div></section>
        <section><h2>Icons</h2><ul className="menu"><Row title="Change someone’s icon" sub="Tap a person, then change it" icon={<Face who={everyone()[0]} />} onClick={() => void go("manage", "people")} /><Row title="Icons people can pick" sub={st.hidden.length ? `${st.hidden.length} off the list` : `All ${ICONS.length} are on the list`} icon={<Icon id="a2" />} onClick={() => void go("manage", "icons")} /></ul></section></main></>
  );
}
function IconList({ run }: Page) {
  const st = style();
  return (
    <><Hero up="manage" title="Icons people can pick" sub="Each one has an everyday, Christmas and winter look. Tap to take one off the list or put it back." />
      <main className="page"><div className="looks">{ICONS.map((x) => { const off = st.hidden.includes(x.id); return <button key={x.id} type="button" className={off ? "off" : ""} aria-pressed={!off} aria-label={`${x.name}, ${off ? "off the list" : "on the list"}`} onClick={() => void run({ action: "look", ...st, hidden: off ? st.hidden.filter((y) => y !== x.id) : [...st.hidden, x.id] }, off ? `${x.name} is back on the list.` : `${x.name} is off the list.`)}><span><b>{x.name}</b><small>{wearer(x.id) ? `${wearer(x.id)} has it` : "Nobody has it yet"}{off ? ". Off the list" : ""}</small></span><span className="trio"><Icon id={x.id} look="base" /><Icon id={x.id} look="christmas" /><Icon id={x.id} look="winter" /></span></button>; })}</div><p className="hint">Anyone already wearing an icon you take off keeps it.</p></main></>
  );
}
function Passcode({ run, onOut }: Page & { onOut: () => void }) {
  const [old, setOld] = useState(""), [p, setP] = useState("");
  return (
    <><Hero up="manage" title="Passcode" />
      <main className="page"><form className="panel" onSubmit={(e) => { e.preventDefault(); void run({ action: "passcode", old, pass: p }, "Passcode changed. Other phones are signed out.").then((ok) => { if (ok) { setOld(""); setP(""); back("manage"); } }); }}>
        <h2>Change it</h2><label className="field">Current passcode<input type="password" autoComplete="current-password" value={old} onChange={(e) => setOld(e.currentTarget.value)} /></label>
        <label className="field">New passcode<input type="password" autoComplete="new-password" value={p} onChange={(e) => setP(e.currentTarget.value)} /></label><button className="btn primary" disabled={!old || p.length < 6}>Change passcode</button><p className="hint">Use at least 6 characters.</p></form>
        <Sure label="Sign out on this phone" ask="You’ll need your passcode to manage things again." yes="Sign out" onYes={() => { void api({ action: "logout" }).catch(() => {}); onOut(); }} /></main></>
  );
}
