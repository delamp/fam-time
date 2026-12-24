import { useCallback, useEffect, useState } from "react";
import { Calendar } from "./Cal";
import { HOUSES, PLACE, dayWords, ranked, clock, decided, drives, everyone, runsIt, faceOf, pinOf, homeOf, longDate, lookNow, monthName, outing, shortDate, style, today, wearer, type FamilyState, type Result, type Round } from "./data";
import { ICONS, IconGrid } from "./Face";
import { Guide, seenGuide } from "./Guide";
import { hasMore, openMore } from "./More";
import { Install, Welcome, canInstall, wearIcon } from "./Install";
import { Art } from "./Art";
import { go, type Tab } from "./nav";
import { ApiError, Loading, api, calendarUrl, changeCount, hush, learn, names, say, standalone, store, useAct } from "./shared";
import { Dock, Going, Hero, Note, Places, RankGrid, RankRow, Roster, Score, Stamp, TabBar, reorder } from "./Ui";

type Draft = { picks: string[]; dates: string[]; out: boolean; note: string };
const empty: Draft = { picks: [], dates: [], out: false, note: "" };
type Put = (s: FamilyState) => void;
/** The last thing this phone saw, so the app opens right away instead of on a spinner. */
const kept = (code: string): FamilyState | null => { try { const x = JSON.parse(store.get("fam-last") || "null") as { code: string; s: FamilyState } | null; if (!x || x.code !== code) return null; learn(x.s); return x.s; } catch { return null; } };

/** Two backups for an iPhone's home screen icon: the code in the address, and a cookie that comes along when the icon is made. */
const spare = () => new URLSearchParams(location.search).get("k") || (/(?:^|; )fam-code=([a-z0-9-]+)/i.exec(document.cookie)?.[1] ?? "");
const keep = (c: string) => { if (/iphone|ipad|ipod|macintosh/i.test(navigator.userAgent)) document.cookie = `fam-code=${c}; path=${location.pathname}; max-age=31536000; samesite=strict; secure`; };

export function FamilyPage({ code: linkCode, tab }: { code: string; tab: Tab }) {
  const first = (linkCode || store.get("fam-code") || spare()).trim().toLowerCase();
  const [code, setCode] = useState(first), [state, setS] = useState<FamilyState | null>(() => kept(first));
  const [typed, setTyped] = useState(""), [error, setError] = useState(""), [needCode, setNeedCode] = useState(!first);
  const [welcome, setWelcome] = useState(() => canInstall() && !store.get("fam-welcome"));
  const [guide, setGuide] = useState(() => !seenGuide());
  const { busy, act } = useAct();
  const setState = (s: FamilyState, c = code) => { setS(s); store.set("fam-last", JSON.stringify({ code: c, s })); };
  const load = useCallback(async (c: string) => {
    const before = changeCount();
    try {
      const s = await api<FamilyState>({ action: "state", code: c, app: standalone() });
      if (changeCount() !== before) return;
      store.set("fam-code", c); keep(c); setCode(c); setState(s, c); setError(""); setNeedCode(false);
    } catch (e) {
      const x = e as ApiError;
      setError(x.message);
      if (!kept(c)) wearIcon("");
      if (x.code === "bad_code") { setNeedCode(true); store.set("fam-last", ""); }
      else if (kept(c)) say("err", "Can’t reach Fam Time right now. This is what it looked like last time.");
    }
  }, []);
  useEffect(() => { if (first) void load(first); }, [first, load]);
  useEffect(() => {
    if (!code) return;
    const again = () => { if (document.visibilityState === "visible") void load(code); };
    document.addEventListener("visibilitychange", again); addEventListener("online", again);
    return () => { document.removeEventListener("visibilitychange", again); removeEventListener("online", again); };
  }, [code, load]);

  const face = state ? faceOf(state.me) : "";
  useEffect(() => { if (face && code) wearIcon(face, code); }, [face, code]);

  if (needCode) return (
    <><Hero title="Cook Fam Time" sub="Everyone has their own link. Open the one that was texted to you." />
      <main className="page"><form onSubmit={(e) => { e.preventDefault(); void act("Checking…", () => load(typed.trim().toLowerCase().replace(/^.*#/, ""))); }}>
        <label className="field">Or type the last part of your link<input placeholder="name-xxxxxxxx" value={typed} onChange={(e) => setTyped(e.currentTarget.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" /></label>
        {error && (typed || first) && <p className="err" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy || !typed.trim()}>{busy ? "Checking…" : "Continue"}</button></form></main></>
  );
  // The link already says who this is, so greet them by name while the latest answers come in.
  const name = /^([a-z]+)-/.exec(code)?.[1] ?? "", hello = name && !error ? `${welcome ? "Hi" : "Hey"}, ${name[0].toUpperCase()}${name.slice(1)}!` : "Cook Fam Time";
  if (!state) return <><Hero title={hello} icon={error ? "" : new URLSearchParams(location.search).get("i") ?? ""} /><main className="page">{error ? <><p className="err" role="alert">{error}</p><button className="btn primary" onClick={() => { setError(""); void load(first); }}>Try again</button></> : <><Loading text="Loading the latest…" /><div className="bones" aria-hidden="true"><i /><i /><i /><i /></div></>}</main></>;
  if (welcome) return <Welcome me={state.me} onDone={() => { setWelcome(false); scrollTo(0, 0); }} />;
  if (guide) return <Guide me={state.me} onDone={() => { setGuide(false); scrollTo(0, 0); }} />;
  return <>
    {tab === "cal" ? <Calendar state={state} code={code} onState={setState} /> : tab === "me" ? <Me state={state} code={code} onState={setState} onGuide={() => { scrollTo(0, 0); setGuide(true); }} /> : <Home state={state} code={code} onState={setState} />}
    <TabBar tab={tab} me={state.me} manage={runsIt(state.me)} />
  </>;
}

/** Your own page: your icon, your phone, and nothing else to look past. */
function Me({ state, code, onState, onGuide }: { state: FamilyState; code: string; onState: Put; onGuide: () => void }) {
  const me = state.me, [open, setOpen] = useState(false), { busy, act } = useAct();
  const pick = (id: string) => (faceOf(me) + pinOf(me) === id ? setOpen(false) : void act("Changing your icon…", async () => { onState(await api<FamilyState>({ action: "face", code, face: id })); setOpen(false); scrollTo({ top: 0, behavior: "smooth" }); return "That’s you now."; }));
  return (
    <><Hero title={me} face={me} sub={homeOf(me) >= 0 ? HOUSES[homeOf(me)] : ""} />
      <main className="page" inert={busy} aria-busy={busy}>
        <section>{open ? <><h2>Pick your icon</h2><p className="hint">Faded ones belong to someone else.</p><IconGrid ids={ICONS.map((x) => x.id).filter((x) => !style().hidden.includes(x) || faceOf(me) === x)} who={me} off={(x) => { const w = wearer(x); return w && w !== me ? w : ""; }} onPick={pick} /><button type="button" className="btn" onClick={() => setOpen(false)}>Keep the one I have</button></>
          : <button type="button" className="btn" onClick={() => setOpen(true)}>Change my icon</button>}</section>
        {!open && <button type="button" className="btn" onClick={onGuide}>Replay the guide</button>}
        <Install />
        <p className="hint">Not {me}? Open your own link instead.</p>
      </main></>
  );
}

/** "Christmas is in 3 days", while the Christmas theme is up. */
function countdown() {
  const n = new Date(), days = Math.round((new Date(n.getFullYear(), 11, 25).getTime() - new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()) / 86400000);
  return lookNow() !== "christmas" || days < 0 || days > 31 ? "" : days === 0 ? "Merry Christmas!" : days === 1 ? "Christmas is tomorrow!" : `Christmas is in ${days} days.`;
}
function Home({ state, code, onState }: { state: FamilyState; code: string; onState: Put }) {
  const r = state.round, m = r ? monthName(r.month) : "", over = !!r?.result && r.result.date < today();
  const been = [...(over ? [r!.result!] : []), ...state.past];
  const Past = been.length > 0 && <section><h2>Where we’ve been</h2><ul className="past">{been.map((x) => <li key={x.date + x.option}><Art id={x.option} /><span><b>{outing(x.option).name}</b>{shortDate(x.date)}</span></li>)}</ul></section>;
  if (r?.result && !over) return <Plan r={r.result} me={state.me} />;
  if (r?.open) return <Ballot key={r.id + r.stage + !!state.mine} r={r} state={state} code={code} onState={onState} />;
  if (r && (r.stage === "dates" || r.stage === "vote")) return (
    <><Hero title={r.stage === "dates" ? "We’re settling on a date" : "Voting has closed"} sub={r.stage === "dates" && !decided(r) ? "The vote opens here once the date is set." : "The plan will show up right here."}><Roster done={state.voted} /></Hero>{Past && <main className="page">{Past}</main>}</>
  );
  const marked = state.free.filter((f) => f.person === state.me && f.days.length);
  return (
    <><Hero title={`Hey, ${state.me}!`} sub={<>{r?.stage === "skipped" ? `We’re skipping ${m}.` : "Nothing to answer right now."} {countdown()}</>} />
      <main className="page">
        <section className="panel"><h2>{marked.length ? "Your free days are in" : "Which days are you free?"}</h2><p>{marked.length ? `You’ve marked ${names(marked.map((f) => `${f.days.length} in ${monthName(f.month)}`))}. Keep it up to date and picking a day gets easy.` : "Mark them on the family calendar, and picking our next day gets easy."}</p>
          <button className={marked.length ? "btn" : "btn primary"} onClick={() => void go("cal")}>{marked.length ? "Update my days" : "Mark my free days"}</button></section>
        {Past}
      </main></>
  );
}

function Ballot({ r, state, code, onState }: { r: Round; state: FamilyState; code: string; onState: Put }) {
  const finding = r.stage === "dates", m = monthName(r.month), set = finding ? decided(r) : "", me = state.me, mine = state.mine, key = `fam-${r.stage}-${r.id}-${me}`;
  // Days they already marked free on the calendar say so.
  const marked = finding ? r.dates.filter((x) => state.free.some((f) => f.person === me && x.startsWith(f.month) && f.days.includes(Number(x.slice(8))))) : [];
  const from = (): Draft => (mine ? { picks: mine.picks, dates: mine.dates, out: finding && !mine.dates.length, note: mine.note } : empty);
  const half = () => { try { return JSON.parse(store.get(key) || "null") as Draft | null; } catch { return null; } };
  const [d, setD] = useState<Draft>(() => half() ?? from()), [editing, setEditing] = useState(() => !mine || !!half());
  const need = Math.min(3, r.options.length);
  const [error, setError] = useState(""), [failed, setFailed] = useState(false), { busy, act } = useAct();
  const change = (p: Partial<Draft>) => { const x = { ...d, ...p }; setD(x); store.set(key, JSON.stringify(x)); setError(""); setFailed(false); };
  async function send() {
    if (finding && !d.dates.length && !d.out) return setError(`Tap the days that work, or “None of these.”`);
    if (!finding && d.picks.length < need) return setError(`Tap your ${PLACE[d.picks.length]} choice.`);
    setError(""); setFailed(false);
    await act("Sending your answer…", async () => {
      try {
        const s = await api<FamilyState>({ action: r.stage, code, roundId: r.id, picks: d.picks, dates: d.dates, note: d.note });
        store.set(key, ""); setEditing(false); onState(s); scrollTo({ top: 0 });
        return "Saved. You’re all set.";
      } catch (e) {
        const x = e as ApiError;
        if (x.code === "closed") { onState(await api<FamilyState>({ action: "state", code }).catch(() => state)); throw x; }
        setFailed(true); setError(x.code === "offline" ? `${navigator.onLine ? "That didn’t go through." : "You’re offline."} Your answers are still here.` : x.message); hush();
      }
    });
  }
  const list = ranked(finding ? r.dates : r.options, state.standing ?? [], finding);
  const waiting = everyone().filter((h) => !state.voted.includes(h));
  if (!editing) return (
    <><Hero title={`You’re all set, ${me}`} sub={finding ? (d.dates.length ? `You can make ${dayWords(d.dates, names)}.` : `You can’t make ${m}.`) : `Your top ${d.picks.length === 1 ? "pick" : d.picks.length}: ${names(d.picks.map((x) => outing(x).name))}.`}><Roster done={state.voted} /></Hero>
      <main className="page"><p>{waiting.length ? `Still waiting on ${names(waiting)}.` : "Everyone has answered."} {finding && !set ? "Once we have a day, you’ll vote on what to do right here." : "The plan will show up right here."}</p>
        {set && <Going id={set} treat={r.treat} me={me} />}
        {state.standing && state.standing.length > 0 && <section><h2>How it’s looking so far</h2><ul className="tally standing">{list.filter((x, i) => list.length <= 8 || (i < 8 && x.people.length > 0)).map((x) => <li key={x.id} className={x.top ? "top" : ""}><span><b>{finding ? longDate(x.id) : outing(x.id).name}</b><Places x={x} days={finding} /></span><Score x={x} days={finding} /></li>)}</ul></section>}
        <button className="btn" onClick={() => setEditing(true)}>Change my answer</button></main></>
  );
  const at = homeOf(me);
  return (
    <form inert={busy} aria-busy={busy} onSubmit={(e) => { e.preventDefault(); void send(); }}>
      <Hero title={finding ? `Which days work, ${me}?` : `What should we do, ${me}?`} sub={finding ? `Answer by ${longDate(r.deadline)}.` : `We’re on for ${longDate(r.date)}. Vote by ${shortDate(r.deadline)}.`}><Roster done={state.voted} /></Hero>
      <main className="page">
        {set && <Going id={set} treat={r.treat} me={me} />}{r.note && <p className="note">{r.note}</p>}
        {finding ? <fieldset><legend className="sr">Days that work</legend><p>{r.dates.length === 1 ? "Tap it if you can make it." : r.dates.length === 2 ? "Tap your favorite day first. Tap the other one too if it works." : "Tap your favorite day first, then your second and third. Then tap any others that work."}</p>
          <div className="dates">{r.dates.length > 8 ? <RankGrid dates={r.dates} list={d.dates} marked={marked} onTap={(x) => change({ out: false, dates: reorder(d.dates, x) })} /> : r.dates.map((x) => <RankRow key={x} id={x} list={d.dates} label={longDate(x)} note={marked.includes(x) ? "You marked this day free" : ""} onTap={() => change({ out: false, dates: reorder(d.dates, x) })} />)}
            <label className="pick quietly"><input type="checkbox" checked={d.out} onChange={(e) => change({ out: e.currentTarget.checked, dates: [] })} /><span>None of these</span></label></div></fieldset>
        : <fieldset><legend className="sr">Your top {need}</legend><p>{need > 2 ? "Tap your favorite first, then your second and third." : "Tap your favorite first, then your second."} Tap one again to take it off.</p><div className="cards">{r.options.map((id) => { const x = outing(id), n = d.picks.indexOf(id); return (
            <div key={id} className={"card" + (n === 0 ? " on" : n > 0 ? " on also" : "")}><label><input type="checkbox" checked={n >= 0} aria-label={x.name + (n >= 0 ? `, ${PLACE[n]} choice` : "")} onChange={(e) => { if (n < 0 && d.picks.length >= need) { e.currentTarget.checked = false; return say("err", `You already picked ${need}. Tap one to take it off first.`); } change({ picks: reorder(d.picks, id) }); }} /><Art id={id} />{n >= 0 && <em>{PLACE[n]} choice</em>}
              <span className="card-text"><b>{x.name}</b>{x.lead && <span>{x.lead}</span>}{x.cost && <span className="facts">{[x.cost, x.io, at >= 0 && drives(id).length ? `${drives(id)[at]} min from ${HOUSES[at]}` : "", x.kid].filter(Boolean).map((f) => <span key={f}>{f}</span>)}</span>}</span></label>
              {hasMore(id) ? <button type="button" className="link" aria-label={`See what’s at ${x.name}`} onClick={() => openMore(id, me)}>See what’s there</button> : x.url && <a href={x.url} target="_blank" rel="noreferrer">See their website</a>}</div>); })}</div></fieldset>}
        <Note label="Anything we should know?" open="Add a note" value={d.note} set={(note) => change({ note })} />
      </main>
      <Dock>{error && <p className="err" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy}>{busy ? <><i className="spin" />Sending…</> : failed ? "Try again" : finding ? (d.out ? "Send my answer" : d.dates.length ? `Send ${d.dates.length} ${d.dates.length === 1 ? "day" : "days"}` : "Tap your favorite day") : d.picks.length >= need ? `Send my top ${need}` : `Now tap your ${PLACE[d.picks.length]} choice`}</button></Dock>
    </form>
  );
}

const daysTo = (iso: string) => { const [y, m, d] = iso.split("-").map(Number), n = new Date(); return Math.round((new Date(y, m - 1, d).getTime() - new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()) / 86400000); };
/** The day itself: when to leave your own house comes first. */
export function Plan({ r, me, children }: { r: Result; me: string; children?: preact.ComponentChildren }) {
  const x = outing(r.option), d = drives(r.option), at = homeOf(me), n = daysTo(r.date), map = `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: `${x.name}, ${x.place}` })}`;
  return (
    <><Hero title={x.name} sub={<>{longDate(r.date)}, {clock(r.time)}<br />{n === 0 ? "That’s today!" : n === 1 ? "That’s tomorrow!" : `${n} days to go`}</>} />
      <main className="page plan"><div className="art"><Art id={r.option} className="plan-art" />{r.treat && <Stamp />}</div>
        {children}
        {at >= 0 && d.length > 0 && <section className="leaveby"><p>Leave {HOUSES[at]} by</p><strong>{clock(r.time, d[at])}</strong>
          <details><summary>When the other houses leave</summary><dl>{HOUSES.map((h, i) => i !== at && <div key={h}><dt>{h}</dt><dd>{clock(r.time, d[i])}</dd></div>)}</dl></details></section>}
        <dl className="facts-list">
          {x.place && <div><dt>Where</dt><dd><a href={map} target="_blank" rel="noreferrer">{x.place}</a></dd></div>}
          {r.dinner && <div><dt>Food after</dt><dd>{r.dinner}</dd></div>}
          <div><dt>Planning</dt><dd>{r.booker ? `${r.booker} is handling it` : "Each house books its own spot"}</dd></div>
          {r.treat && <div><dt>Paying</dt><dd>It’s on {r.treat}</dd></div>}
        </dl>
        {r.note && <p className="note">{r.note}</p>}
        {hasMore(r.option) && <button type="button" className="btn" onClick={() => openMore(r.option, me, r.treat)}>See what’s there</button>}
        <a className="btn primary" href={calendarUrl(r)} target="_blank" rel="noreferrer" onClick={() => say("ok", "Opening your calendar…")}>Add to my calendar</a>
      </main></>
  );
}
