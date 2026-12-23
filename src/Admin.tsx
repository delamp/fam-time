import { useEffect, useState, type FormEvent } from "react";
import { decided, faceOf, seasonLook, style, wearer, type Style, DINNERS, HOUSES, OUTINGS, PEOPLE, clock, everyone, bestDays, longDate, monthName, nextMonths, outing, seasonIndex, shortDate, type AdminState, type Answer, type Free, type PersonLink, type Round } from "./data";
import { Face, Faces, ICONS, Icon, IconGrid } from "./Face";
import { Going } from "./Vote";
import { Art } from "./Art";
import { ApiError, HOME, Loading, ResultCard, Steps, Sure, api, changeCount, names, ownLink, resultText, say, shareText, store, useAct, useSaved } from "./shared";

type Run = (body: Record<string, unknown>, done?: string) => Promise<boolean>;

/** What the person sees while each thing is happening. */
const DOING: Record<string, string> = {
  setup: "Saving your passcode…", login: "Signing you in…", create: "Setting up the month…", setdate: "Starting the vote…", skip: "Skipping the month…",
  close: "Closing…", reopen: "Opening it again…", backtodates: "Going back to dates…", delete: "Deleting…", enter: "Saving their answer…", unvote: "Removing their answer…",
  post: "Posting the plan…", newcode: "Making a new link…", passcode: "Changing your passcode…", setface: "Changing the icon…", look: "Updating the icons…",
};
/** These change the whole screen, so start back at the top. */
const MOVES = ["create", "setdate", "skip", "reopen", "backtodates", "delete", "post"];

export function AdminPage() {
  const [s, setS] = useState<AdminState | null>(null);
  const [mode, setMode] = useState<"load" | "login" | "setup" | "in">("load");
  const [key, setKey] = useState("");
  const [pass, setPass] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const { busy, act } = useAct();

  useEffect(() => {
    const k = new URLSearchParams(location.hash.slice(1)).get("setup") ?? "";
    if (k) { setKey(k); setMode("setup"); return; }
    if (!store.get("fam-token")) { setMode("login"); return; }
    api<AdminState>({ action: "admin" }).then((x) => { setS(x); setMode("in"); }).catch((e: ApiError) => { setMode("login"); if (e.code !== "signin") setError(e.message); });
  }, []);
  const run: Run = async (body, done = "") => {
    setError("");
    return act(DOING[String(body.action)] ?? "Saving…", async () => {
      try {
        setS(await api<AdminState>(body)); setMode("in");
        if (MOVES.includes(String(body.action))) window.scrollTo({ top: 0 });
        return done;
      } catch (e) {
        const x = e as ApiError;
        if (x.code === "signin") setMode("login");
        if (x.code === "used") { history.replaceState(null, "", "#admin"); setMode("login"); }
        if (mode !== "in") setError(x.message);
        throw x;
      }
    });
  };
  // Show the newest votes when you come back to the page.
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
      if (await run({ action: "setup", key, pass }, "You’re all set. Start the first month below.")) history.replaceState(null, "", "#admin");
    } else await run({ action: "login", pass });
    setPass(""); setAgain("");
  }

  if (mode === "load") return <main className="page narrow"><h1>Manage Fam Time</h1><Loading text="Getting the latest answers…" /></main>;
  if (mode !== "in" || !s) return (
    <main className="page narrow"><h1>{mode === "setup" ? "Choose your passcode" : "Manage Fam Time"}</h1>
      <p>{mode === "setup" ? "Only people with this passcode can see votes and post plans. Use at least 6 characters." : "Enter your passcode. Forgot it? Open your Google Sheet and use the Fam Time menu to reset it."}</p>
      <form onSubmit={(e) => void enter(e)}>
        <label className="field">Passcode<input type="password" value={pass} onChange={(e) => setPass(e.currentTarget.value)} autoComplete={mode === "setup" ? "new-password" : "current-password"} /></label>
        {mode === "setup" && <label className="field">Type it again<input type="password" value={again} onChange={(e) => setAgain(e.currentTarget.value)} autoComplete="new-password" /></label>}
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy || !pass}>{busy ? <><i className="spin" />One moment…</> : mode === "setup" ? "Save passcode" : "Sign in"}</button>
      </form></main>
  );
  const link = HOME;
  // Getting everyone in comes first, until they are.
  const inviting = !s.round && s.links.some((x) => !x.at);
  const r = s.round;
  return (
    <main className="page admin" inert={busy} aria-busy={busy}>
      {inviting && <Links links={s.links} run={run} />}
      {r && r.stage === "dates" ? <Finding key={r.id} r={r} answers={s.answers} links={s.links} run={run} busy={busy} link={link} first={s.first} />
        : r && r.stage === "vote" ? <Voting key={r.id} r={r} answers={s.answers} votes={s.votes} links={s.links} run={run} busy={busy} link={link} /> : (
        <>{r?.result && <><ResultCard r={r.result} /><div className="row"><button className="btn" onClick={() => void shareText(`${resultText(r.result!)} Details: ${link}`)}>Text the plan</button><Again r={r} run={run} label={decided(r) ? "Undo and pick another date" : "Undo and vote again"} /></div></>}
          {r?.stage === "skipped" && <section><h1>Skipping {monthName(r.month)}</h1><div className="row"><button className="btn" onClick={() => void shareText(`Fam Time: we’re skipping ${monthName(r.month)}. We’ll find a date for the next one soon.`)}>Text the family</button><Again r={r} run={run} label="Never mind, find a date" /></div></section>}
          <Create run={run} busy={busy} first={!r} last={r?.month ?? ""} free={s.free} plan={r ? null : s.first} /></>
      )}
      {!inviting && <Links links={s.links} run={run} />}
      <Icons run={run} />
      <a className="btn" href={`#${s.links[0]?.code ?? ""}`}>Open my own page</a>
      <Settings run={run} onOut={() => { setS(null); setMode("login"); }} />
    </main>
  );
}

/** Text the group, or nudge one person with their own link. */
function Ask({ waiting, links, text, link, first }: { waiting: string[]; links: PersonLink[]; text: string; link: string; first: boolean }) {
  if (!waiting.length) return null;
  return <section className="ask"><button className="btn primary" onClick={() => void shareText(`${text} ${link}`)}>{first ? "Text the family group" : "Text the group a reminder"}</button>
    <details><summary>Text just one person</summary><p>This sends their own link, so it opens right to their page.</p><div className="chips">{waiting.map((p) => <button key={p} type="button" onClick={() => void shareText(`${text} ${ownLink(links.find((x) => x.person === p)?.code ?? "")}`)}><Face who={p} />{p}</button>)}</div></details></section>;
}
const when = (t: number) => new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
/** Everyone's own link, and whether they've opened it. */
function Links({ links, run }: { links: PersonLink[]; run: Run }) {
  const inn = links.filter((x) => x.at).length, [open, setOpen] = useState("");
  const invite = (x: PersonLink) => `Hey ${x.person}! This is your own link to Fam Time, where we pick what we’re doing next. Tap it and follow the steps to put it on your phone. It’s just for you, so please don’t forward it: ${ownLink(x.code)}`;
  return (
    <details className="settings" open={inn < links.length}><summary>Who’s in: {inn} of {links.length}</summary>
      <p>Text each person their own link. That’s how the app knows who’s who.</p>
      <ul className="people">{links.map((x) => <li key={x.person} className={x.at ? "in" : ""}>
        <div><Face who={x.person} /><span><b>{x.person}</b>{x.at ? `${x.app ? "On their phone. " : ""}Opened ${when(x.at)}` : "Not opened yet"}</span>
          <button type="button" className={x.at ? "btn" : "btn primary"} onClick={() => void shareText(invite(x))}>Text {x.person}</button>
          <button type="button" className="more" aria-expanded={open === x.person} aria-label={`More for ${x.person}`} onClick={() => setOpen(open === x.person ? "" : x.person)}>•••</button></div>
        {open === x.person && <div className="row"><button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(ownLink(x.code)).then(() => say("ok", `${x.person}’s link is copied.`)).catch(() => say("err", "Couldn’t copy it. Use the Text button instead."))}>Copy link</button>
          <Sure label="Replace link" ask={`${x.person}’s link will stop working, and you’ll need to text a new one.`} yes="Yes, replace it" onYes={() => void run({ action: "newcode", person: x.person }, `${x.person} has a new link. Text it to them.`)} /></div>}
      </li>)}</ul></details>
  );
}

const waitingOn = (l: Answer[]) => everyone().filter((h) => !l.some((v) => v.person === h));
/** The choices the most people picked. */
const leaders = (keys: string[], count: (k: string) => Answer[]) => { const most = Math.max(0, ...keys.map((k) => count(k).length)); return most ? keys.filter((k) => count(k).length === most) : []; };
const Notes = ({ l }: { l: Answer[] }) => <>{l.some((v) => v.note) && <section><h2>Notes</h2>{l.filter((v) => v.note).map((v) => <p key={v.person}><b>{v.person}:</b> {v.note}</p>)}</section>}</>;
const DateTally = ({ r, answers, top }: { r: Round; answers: Answer[]; top: string[] }) => (
  <ul className="tally">{r.dates.map((d) => { const f = answers.filter((v) => v.dates.includes(d)), no = answers.filter((v) => !v.dates.includes(d)); return <li key={d} className={top.includes(d) ? "top" : ""}><span><b>{longDate(d)}</b><Faces l={f.map((v) => v.person)} />{f.length === everyone().length ? "Works for everybody" : f.length ? names(f.map((v) => v.person)) : "Nobody yet"}{f.length > 0 && no.length > 0 && <i>Can’t: {names(no.map((v) => v.person))}</i>}</span><strong>{f.length}</strong></li>; })}</ul>
);
const Remove = ({ r, run, busy }: { r: Round; run: Run; busy: boolean }) => (
  <details><summary>Delete {monthName(r.month)}</summary><p>This removes the dates, the outings and everyone’s answers. It can’t be undone.</p>
    <button className="btn danger" disabled={busy} onClick={() => void run({ action: "delete", roundId: r.id }, "Deleted.")}>Delete it for good</button></details>
);

function Finding({ r, answers, links, run, busy, link, first }: { first: AdminState["first"]; r: Round; answers: Answer[]; links: PersonLink[]; run: Run; busy: boolean; link: string }) {
  const waiting = waitingOn(answers), m = monthName(r.month), set = decided(r);
  const top = leaders(r.dates, (d) => answers.filter((v) => v.dates.includes(d)));
  const [setting, setSetting] = useState(false);
  return (
    <>
      <header><Steps at={0} skip={!!set} /><h1>{answers.length} of {everyone().length} people answered</h1>
        <p>{r.open ? `Finding a date for ${m} until ${longDate(r.deadline)}.` : `Done collecting dates for ${m}.`}{waiting.length > 0 && ` Waiting on ${names(waiting)}.`}</p></header>
      {r.open && <Ask waiting={waiting} links={links} first={!answers.length} link={link} text={`Fam Time: ${set ? `we’re doing ${outing(set).name} in ${m}!` : `are we doing something in ${m}?`} Tap the dates that work for you by ${shortDate(r.deadline)}:`} />}
      {set && <Going id={set} />}
      <section><h2>Dates</h2><DateTally r={r} answers={answers} top={top} /></section>
      <Notes l={answers} />
      {setting ? set ? <Post r={r} run={run} busy={busy} option={set} offers={[]} tied={false} days={top} treat={first?.outing === set ? first.treat : ""} /> : <SetDate r={r} run={run} busy={busy} date={top[0] ?? ""} tied={top.length > 1} />
        : <div className="row"><button className="btn primary" disabled={!answers.length} onClick={() => setSetting(true)}>{set ? "Set the date and post it" : "Set the date"}</button>
          <Sure label={`Skip ${m}`} ask={`The family will see that we’re skipping ${m}. You can undo it.`} yes={`Yes, skip ${m}`} onYes={() => void run({ action: "skip", roundId: r.id }, `Skipping ${m}.`)} /></div>}
      {!r.open && <div className="row"><Again r={r} run={run} label="Ask for dates again" /></div>}
      <Enter r={r} list={answers} run={run} busy={busy} />
      <Remove r={r} run={run} busy={busy} />
    </>
  );
}

function SetDate({ r, run, busy, date, tied }: { r: Round; run: Run; busy: boolean; date: string; tied: boolean }) {
  const k = `fam-set-${r.id}`, [d, setD] = useState(date), [opts, setOpts] = useSaved<string[]>(k + "o", []), [deadline, setDeadline] = useSaved(k + "d", ""), [note, setNote] = useSaved(k + "n", "");
  return (
    <form className="panel" onSubmit={(e) => { e.preventDefault(); void run({ action: "setdate", roundId: r.id, date: d, options: opts, deadline, note }, "The vote is live. Now let everyone know."); }}>
      <h2>Set the date and start the vote</h2>{tied && <p className="hint">Some dates are tied. You make the call.</p>}
      <label className="field">Date<select required value={d} onChange={(x) => setD(x.currentTarget.value)}><option value="">Choose one</option>{r.dates.map((x) => <option key={x} value={x}>{longDate(x)}</option>)}</select></label>
      <Pick opts={opts} setOpts={setOpts} date={d} />
      <label className="field">Voting ends<input type="date" required value={deadline} onChange={(e) => setDeadline(e.currentTarget.value)} /></label>
      <label className="field">Message on the ballot (optional)<textarea rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.currentTarget.value)} /></label>
      <button className="btn primary" disabled={busy}>Start the vote</button>
      <p className="hint">Nobody gets a message until you text them.</p>
    </form>
  );
}

function Voting({ r, answers, votes, links, run, busy, link }: { r: Round; answers: Answer[]; votes: Answer[]; links: PersonLink[]; run: Run; busy: boolean; link: string }) {
  const waiting = waitingOn(votes);
  const favs = (o: string) => votes.filter((v) => v.favorite === o);
  const top = leaders(r.options, favs);
  const offers = votes.filter((v) => v.canBook).map((v) => v.person);
  const cant = answers.filter((v) => !v.dates.includes(r.date)).map((v) => v.person);
  const [posting, setPosting] = useState(false);
  return (
    <>
      <header><Steps at={1} /><h1>{votes.length} of {everyone().length} people voted</h1>
        <p>We’re on for {longDate(r.date)}. {r.open ? `Voting is open until ${longDate(r.deadline)}.` : "Voting is closed."}{waiting.length > 0 && ` Waiting on ${names(waiting)}.`}{cant.length > 0 && ` ${names(cant)} can’t make that date.`}</p></header>
      {r.open && <Ask waiting={waiting} links={links} first={!votes.length} link={link} text={`Fam Time is on for ${longDate(r.date)}! Vote on what we do by ${shortDate(r.deadline)}:`} />}
      <section><h2>Favorites</h2>
        <ul className="tally">{r.options.map((o) => { const f = favs(o); return <li key={o} className={top.includes(o) ? "top" : ""}><Art id={o} /><span><b>{outing(o).name}</b><Faces l={f.map((v) => v.person)} />{f.length ? names(f.map((v) => v.person)) : "No votes yet"}</span><strong>{f.length}</strong></li>; })}</ul></section>
      <section><h2>Who can book it</h2><p>{offers.length ? `${names(offers)} offered to book it.` : "Nobody has offered yet. If nobody does, each house books its own spot."}</p></section>
      <Notes l={votes} />
      {posting ? <Post r={r} run={run} busy={busy} option={top[0] ?? ""} offers={offers} tied={top.length > 1} />
        : <div className="row"><button className="btn primary" onClick={() => setPosting(true)} disabled={!votes.length}>Pick the winner</button>
          {r.open ? <button className="btn" disabled={busy} onClick={() => void run({ action: "close", roundId: r.id }, "Voting is closed.")}>Close voting</button> : <Again r={r} run={run} label="Open voting again" />}</div>}
      <Enter r={r} list={votes} run={run} busy={busy} />
      <details><summary>Change the date</summary><p>This goes back to finding a date. Everyone’s dates stay, but the votes on what to do are cleared.</p><Again r={r} run={run} label="Go back to dates" action="backtodates" /></details>
      <Remove r={r} run={run} busy={busy} />
    </>
  );
}

function Post({ r, run, busy, option, offers, tied, days, treat = "" }: { days?: string[]; treat?: string; r: Round; run: Run; busy: boolean; option: string; offers: string[]; tied: boolean }) {
  const [o, setO] = useState(option), [t, setT] = useState(outing(option).meet), [e, setE] = useState(""), [n, setN] = useState(""), [k, setK] = useState(offers[0] ?? ""), [w, setW] = useState(treat), [day, setDay] = useState(days?.[0] ?? r.date);
  const list = DINNERS[outing(o).area] ?? [];
  const people = everyone().map((x) => <option key={x} value={x}>{x}{offers.includes(x) ? " (offered)" : ""}</option>);
  return (
    <form className="panel" onSubmit={(x) => { x.preventDefault(); void run({ action: "post", roundId: r.id, option: o, date: day, time: t, dinner: e, note: n, booker: k, treat: w }, "Posted. Everyone can see it in the app."); }}>
      <h2>Post the plan</h2>{tied && <p className="hint">Outings are tied. You make the call.</p>}
      {days && <label className="field">Date<select required value={day} onChange={(x) => setDay(x.currentTarget.value)}><option value="">Choose one</option>{r.dates.map((x) => <option key={x} value={x}>{longDate(x)}{days.includes(x) ? " (works for the most)" : ""}</option>)}</select></label>}
      <label className="field">Outing<select required value={o} onChange={(x) => { setO(x.currentTarget.value); setT(outing(x.currentTarget.value).meet); setE(""); }}><option value="">Choose one</option>{r.options.map((x) => <option key={x} value={x}>{outing(x).name}</option>)}</select></label>
      <label className="field">Meet there at<input type="time" required value={t} onChange={(x) => setT(x.currentTarget.value)} /></label>
      <label className="field">Who’s booking it?<select value={k} onChange={(x) => setK(x.currentTarget.value)}><option value="">Each house books its own</option>{people}</select></label>
      <label className="field">Who’s paying?<select value={w} onChange={(x) => setW(x.currentTarget.value)}><option value="">Each house covers its own</option>{[...PEOPLE.map(names), ...everyone()].map((x) => <option key={x} value={x}>It’s on {x}</option>)}</select></label>
      <label className="field">Food after (optional)<input maxLength={90} value={e} onChange={(x) => setE(x.currentTarget.value)} /></label>
      {list.length > 0 && <div className="chips">{list.map((x) => <button type="button" key={x} aria-pressed={e === x} onClick={() => setE(e === x ? "" : x)}>{x}</button>)}</div>}
      <label className="field">Note to everyone (optional)<textarea rows={2} maxLength={400} value={n} onChange={(x) => setN(x.currentTarget.value)} /></label>
      <button className="btn primary" disabled={busy}>Post it</button>
    </form>
  );
}

function Enter({ r, list, run, busy }: { r: Round; list: Answer[]; run: Run; busy: boolean }) {
  const finding = r.stage === "dates";
  const [h, setH] = useState(""), [f, setF] = useState(""), [d, setD] = useState<string[]>([]);
  const old = list.find((v) => v.person === h);
  return (
    <details><summary>Enter an answer for someone</summary><p>For when someone just texts you.</p>
      <form onSubmit={(e) => { e.preventDefault(); void run({ action: "enter", roundId: r.id, person: h, favorite: f, canBook: old?.canBook ?? false, dates: d, note: old?.note ?? "" }, `${h}’s answer is saved.`).then((ok) => { if (ok) { setH(""); setF(""); setD([]); } }); }}>
        <label className="field">Who<select required value={h} onChange={(e) => { const v = list.find((x) => x.person === e.currentTarget.value); setH(e.currentTarget.value); setF(v?.favorite ?? ""); setD(v?.dates ?? []); }}><option value="">Choose one</option>{PEOPLE.map((l, i) => <optgroup key={HOUSES[i]} label={HOUSES[i]}>{l.map((x) => <option key={x} value={x}>{x}{list.some((v) => v.person === x) ? " (answered)" : ""}</option>)}</optgroup>)}</select></label>
        {finding ? <><p className="hint">Leave every date blank if they can’t make it.</p><div className="dates">{r.dates.map((x) => <label key={x} className="pick"><input type="checkbox" checked={d.includes(x)} onChange={(e) => setD(e.currentTarget.checked ? [...d, x] : d.filter((y) => y !== x))} /><span>{longDate(x)}</span></label>)}</div></>
          : <label className="field">Favorite<select required value={f} onChange={(e) => setF(e.currentTarget.value)}><option value="">Choose one</option>{r.options.map((x) => <option key={x} value={x}>{outing(x).name}</option>)}</select></label>}
        <button className="btn primary" disabled={busy}>{old ? "Update answer" : "Save answer"}</button>
        {old && <button type="button" className="btn" disabled={busy} onClick={() => void run({ action: "unvote", roundId: r.id, person: h }, `${h}’s answer is removed.`).then(() => { setH(""); setF(""); setD([]); })}>Remove answer</button>}
      </form></details>
  );
}

function Again({ r, run, label, action = "reopen" }: { r: Round; run: Run; label: string; action?: string }) {
  const [on, setOn] = useState(false), [d, setD] = useState("");
  if (!on) return <button className="btn" onClick={() => setOn(true)}>{label}</button>;
  return <form className="panel" onSubmit={(e) => { e.preventDefault(); void run({ action, roundId: r.id, deadline: d }, "It’s open again."); }}>
    <label className="field">New deadline<input type="date" required value={d} onChange={(e) => setD(e.currentTarget.value)} /></label><button className="btn primary">Open it</button></form>;
}

function Pick({ opts, setOpts, date }: { opts: string[]; setOpts: (o: string[]) => void; date: string }) {
  const [custom, setCustom] = useState("");
  const si = date ? seasonIndex(date) : -1;
  const fit = (s: string) => (si < 0 ? "" : s[si] === "B" ? "Best now" : s[si] === "G" ? "Good now" : "Off season");
  const rank = (s: string) => (si < 0 ? 0 : s[si] === "B" ? 0 : s[si] === "G" ? 1 : 2);
  const toggle = (id: string) => setOpts(opts.includes(id) ? opts.filter((x) => x !== id) : opts.length < 6 ? [...opts, id] : opts);
  const group = (g: string, t: string) => (
    <><h3>{t}</h3><div className="outings">{OUTINGS.filter((x) => x.group === g).sort((a, b) => rank(a.seasons) - rank(b.seasons)).map((x) => (
      <label key={x.id} className="outing"><input type="checkbox" checked={opts.includes(x.id)} onChange={() => toggle(x.id)} disabled={!opts.includes(x.id) && opts.length >= 6} /><Art id={x.id} /><span><b>{x.name}</b><i>{[fit(x.seasons), x.io].filter(Boolean).join(", ")}</i></span></label>
    ))}</div></>
  );
  return (
    <fieldset><legend>Outings to vote on</legend><p className="hint" role="status">{opts.length} picked. Choose 2 to 6. What’s in season is at the top.</p>
      {opts.filter((x) => x.startsWith("custom:")).map((x) => <p key={x} className="own"><b>{x.slice(7)}</b><button type="button" onClick={() => toggle(x)}>Remove</button></p>)}
      {group("fam", "Fam Time")}{group("two", "Just The Two of Us")}
      <div className="add"><label className="field">Something else<input maxLength={80} value={custom} onChange={(e) => setCustom(e.currentTarget.value)} /></label>
        <button type="button" className="btn" disabled={custom.trim().length < 2 || opts.length >= 6} onClick={() => { toggle("custom:" + custom.trim()); setCustom(""); }}>Add it</button></div></fieldset>
  );
}

function Create({ run, busy, first, last, free, plan }: { plan: AdminState["first"]; run: Run; busy: boolean; first: boolean; last: string; free: Free[] }) {
  const all = nextMonths(12);
  const [month, setMonth] = useState(all.find((x) => x > last && x > all[0]) ?? all[1]);
  const [dates, setDates] = useSaved<string[]>("fam-new-dates", ["", "", ""]);
  const [deadline, setDeadline] = useSaved("fam-new-by", "");
  const [note, setNote] = useSaved("fam-new-note", plan?.note ?? "");
  const [pick, setPick] = useSaved("fam-new-pick", plan?.outing ?? ""), [other, setOther] = useSaved("fam-new-other", "");
  const what = pick === "other" ? "custom:" + other.trim() : pick;
  const real = [...new Set(dates.filter(Boolean))].sort();
  const best = bestDays(free, month).slice(0, 6);
  const toggle = (x: string) => { if (dates.includes(x)) return setDates(dates.map((y) => (y === x ? "" : y))); const i = dates.indexOf(""); setDates(i >= 0 ? dates.map((y, j) => (j === i ? x : y)) : dates.length < 8 ? [...dates, x] : dates); };
  return (
    <form className="create" onSubmit={(e) => { e.preventDefault(); void run({ action: "create", month, dates: real, deadline, note, pick: what }, "It’s live. Now let everyone know.").then((ok) => { if (ok) ["dates", "by", "note", "pick", "other"].forEach((x) => store.set("fam-new-" + x, "")); }); }}>
      <header>{first ? <h1>Are we doing something?</h1> : <h2>Plan the next one</h2>}<p>{pick ? "The outing is decided, so everyone just picks dates. No vote." : "Start with the date. You’ll choose the outings to vote on once you know what works."}</p></header>
      <label className="field">What are we doing?<select value={pick} onChange={(e) => setPick(e.currentTarget.value)}><option value="">Let the family vote</option><optgroup label="We already know">{OUTINGS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}<option value="other">Something else</option></optgroup></select></label>
      {pick === "other" ? <label className="field">What is it?<input required minLength={2} maxLength={80} value={other} onChange={(e) => setOther(e.currentTarget.value)} /></label> : pick && <Going id={pick} />}
      <label className="field">Month<select value={month} onChange={(e) => setMonth(e.currentTarget.value)}>{all.map((x) => <option key={x} value={x}>{monthName(x)} {x.slice(0, 4)}</option>)}</select></label>
      <fieldset><legend>Possible dates</legend>
        {best.length > 0 ? <><p className="hint">Best days from the family calendar. Tap to add them.</p><div className="chips">{best.map((x) => <button key={x.date} type="button" aria-pressed={dates.includes(x.date)} onClick={() => toggle(x.date)}>{shortDate(x.date)}, {x.people.length} free</button>)}</div></>
          : <p className="hint">Nobody has marked {monthName(month)} on the family calendar yet. <button type="button" className="inline" onClick={() => void shareText(`Fam Time: can everybody mark the days you’re free in ${monthName(month)}? Open the app and tap “Our calendar.” ${HOME}`)}>Text the group to ask</button></p>}
        {dates.map((d, i) => <label key={i} className="field"><span className="sr">Date {i + 1}</span><input type="date" value={d} onChange={(e) => setDates(dates.map((x, j) => (j === i ? e.currentTarget.value : x)))} /></label>)}
        {dates.length < 8 && <button type="button" className="btn" onClick={() => setDates([...dates, ""])}>Add another date</button>}</fieldset>
      <label className="field">Answer by<input type="date" required value={deadline} onChange={(e) => setDeadline(e.currentTarget.value)} /></label>
      <label className="field">Message to everyone (optional)<textarea rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.currentTarget.value)} /></label>
      <button className="btn primary" disabled={busy || !real.length}>Ask the family</button>
      <p className="hint">Nobody gets a message until you text them.</p>
    </form>
  );
}

/** The icon list: who wears what, which ones people can pick, and the hats. */
function Icons({ run }: { run: Run }) {
  const st = style(), [who, setWho] = useState("");
  const look = (p: Partial<Style>, done: string) => void run({ action: "look", ...st, ...p }, done);
  const now = { christmas: "Christmas hats", winter: "winter hats", base: "no hats" }[seasonLook()];
  return (
    <details className="settings"><summary>Icons</summary>
      <label className="field">Hats<select value={st.season} onChange={(e) => look({ season: e.currentTarget.value as Style["season"] }, "Everyone’s icons are updated.")}><option value="auto">Follow the season (now: {now})</option><option value="christmas">Christmas hats</option><option value="winter">Winter hats</option><option value="base">No hats</option></select></label>
      <h3>Who has which icon</h3><p>Tap a person to change theirs. If someone else has it, they trade.</p>
      <div className="chips withface">{everyone().map((p) => <button key={p} type="button" aria-pressed={who === p} onClick={() => setWho(who === p ? "" : p)}><Face who={p} />{p}</button>)}</div>
      {who && <IconGrid ids={ICONS.map((x) => x.id)} on={(x) => faceOf(who) === x} onPick={(x) => void run({ action: "setface", person: who, face: x }, `${who}’s icon is changed.`).then((ok) => { if (ok) setWho(""); })} />}
      <h3>The list people can pick from</h3><p>Tap to take one off the list or put it back.</p>
      <div className="icons">{ICONS.map((x) => { const off = st.hidden.includes(x.id), w = wearer(x.id); return <button key={x.id} type="button" className={off ? "off" : ""} aria-pressed={!off} aria-label={`${x.name}, ${off ? "off the list" : "on the list"}`} onClick={() => look({ hidden: off ? st.hidden.filter((y) => y !== x.id) : [...st.hidden, x.id] }, off ? `${x.name} is back on the list.` : `${x.name} is off the list.`)}><Icon id={x.id} /><small>{w || x.name}</small></button>; })}</div>
    </details>
  );
}

function Settings({ run, onOut }: { run: Run; onOut: () => void }) {
  const [old, setOld] = useState(""), [p, setP] = useState("");
  return (
    <details className="settings"><summary>Your passcode</summary>
      <form onSubmit={(e) => { e.preventDefault(); void run({ action: "passcode", old, pass: p }, "Passcode changed. Other phones are signed out.").then((ok) => { if (ok) { setOld(""); setP(""); } }); }}>
        <label className="field">Current passcode<input type="password" autoComplete="current-password" value={old} onChange={(e) => setOld(e.currentTarget.value)} /></label>
        <label className="field">New passcode<input type="password" autoComplete="new-password" value={p} onChange={(e) => setP(e.currentTarget.value)} /></label>
        <button className="btn" disabled={!old || !p}>Change passcode</button></form>
      <button className="btn" onClick={() => { void api({ action: "logout" }).catch(() => {}); store.set("fam-token", ""); onOut(); }}>Sign out</button>
    </details>
  );
}
