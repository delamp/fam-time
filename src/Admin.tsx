import { useEffect, useState, type FormEvent } from "react";
import { DINNERS, HOUSES, OUTINGS, PEOPLE, clock, everyone, longDate, monthName, outing, seasonIndex, shortDate, type AdminState, type Answer, type Round } from "./data";
import { Art } from "./Art";
import { ApiError, Loading, ResultCard, Steps, Sure, api, changeCount, names, resultText, say, shareText, store, useAct, useSaved } from "./shared";

type Run = (body: Record<string, unknown>, done?: string) => Promise<boolean>;

/** What the person sees while each thing is happening. */
const DOING: Record<string, string> = {
  setup: "Saving your passcode…", login: "Signing you in…", create: "Setting up the month…", setdate: "Starting the vote…", skip: "Skipping the month…",
  close: "Closing…", reopen: "Opening it again…", backtodates: "Going back to dates…", delete: "Deleting…", enter: "Saving their answer…", unvote: "Removing their answer…",
  post: "Posting the plan…", newcode: "Making a new link…", passcode: "Changing your passcode…",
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
  const link = `${location.origin}${location.pathname}#k=${s.code}`;
  const r = s.round;
  return (
    <main className="page admin" inert={busy} aria-busy={busy}>
      {r && r.stage === "dates" ? <Finding key={r.id} r={r} answers={s.answers} run={run} busy={busy} link={link} />
        : r && r.stage === "vote" ? <Voting key={r.id} r={r} answers={s.answers} votes={s.votes} run={run} busy={busy} link={link} /> : (
        <>{r?.result && <><ResultCard r={r.result} /><div className="row"><button className="btn" onClick={() => void shareText(`${resultText(r.result!)} Details: ${link}`)}>Text the plan</button><Again r={r} run={run} label="Undo and vote again" /></div></>}
          {r?.stage === "skipped" && <section><h1>Skipping {monthName(r.month)}</h1><div className="row"><button className="btn" onClick={() => void shareText(`Fam Time: we’re skipping ${monthName(r.month)}. We’ll find a date for the next one soon.`)}>Text the family</button><Again r={r} run={run} label="Never mind, find a date" /></div></section>}
          <Create run={run} busy={busy} first={!r} last={r?.month ?? ""} /></>
      )}
      <a className="btn" href={`#k=${s.code}`}>See what the family sees</a>
      <Settings link={link} run={run} onOut={() => { setS(null); setMode("login"); }} />
    </main>
  );
}

const waitingOn = (l: Answer[]) => everyone().filter((h) => !l.some((v) => v.person === h));
/** The choices the most people picked. */
const leaders = (keys: string[], count: (k: string) => Answer[]) => { const most = Math.max(0, ...keys.map((k) => count(k).length)); return most ? keys.filter((k) => count(k).length === most) : []; };
const Notes = ({ l }: { l: Answer[] }) => <>{l.some((v) => v.note) && <section><h2>Notes</h2>{l.filter((v) => v.note).map((v) => <p key={v.person}><b>{v.person}:</b> {v.note}</p>)}</section>}</>;
const DateTally = ({ r, answers, top }: { r: Round; answers: Answer[]; top: string[] }) => (
  <ul className="tally">{r.dates.map((d) => { const f = answers.filter((v) => v.dates.includes(d)), no = answers.filter((v) => !v.dates.includes(d)); return <li key={d} className={top.includes(d) ? "top" : ""}><span><b>{longDate(d)}</b>{f.length === everyone().length ? "Works for everybody" : f.length ? names(f.map((v) => v.person)) : "Nobody yet"}{f.length > 0 && no.length > 0 && <i>Can’t: {names(no.map((v) => v.person))}</i>}</span><strong>{f.length}</strong></li>; })}</ul>
);
const Remove = ({ r, run, busy }: { r: Round; run: Run; busy: boolean }) => (
  <details><summary>Delete {monthName(r.month)}</summary><p>This removes the dates, the outings and everyone’s answers. It can’t be undone.</p>
    <button className="btn danger" disabled={busy} onClick={() => void run({ action: "delete", roundId: r.id }, "Deleted.")}>Delete it for good</button></details>
);

function Finding({ r, answers, run, busy, link }: { r: Round; answers: Answer[]; run: Run; busy: boolean; link: string }) {
  const waiting = waitingOn(answers), m = monthName(r.month);
  const top = leaders(r.dates, (d) => answers.filter((v) => v.dates.includes(d)));
  const [setting, setSetting] = useState(false);
  return (
    <>
      <header><Steps at={0} /><h1>{answers.length} of {everyone().length} people answered</h1>
        <p>{r.open ? `Finding a date for ${m} until ${longDate(r.deadline)}.` : `Done collecting dates for ${m}.`}{waiting.length > 0 && ` Waiting on ${names(waiting)}.`}</p></header>
      {r.open && waiting.length > 0 && <div className="row"><button className="btn primary" onClick={() => void shareText(`Fam Time: are we doing something in ${m}? Tap the dates that work for you by ${shortDate(r.deadline)}: ${link}`)}>{answers.length ? "Text a reminder" : "Text the link"}</button></div>}
      <section><h2>Dates</h2><DateTally r={r} answers={answers} top={top} /></section>
      <Notes l={answers} />
      {setting ? <SetDate r={r} run={run} busy={busy} date={top[0] ?? ""} tied={top.length > 1} />
        : <div className="row"><button className="btn primary" disabled={!answers.length} onClick={() => setSetting(true)}>Set the date</button>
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
    <form className="panel" onSubmit={(e) => { e.preventDefault(); void run({ action: "setdate", roundId: r.id, date: d, options: opts, deadline, note }, "The vote is live. Now text the link to everyone."); }}>
      <h2>Set the date and start the vote</h2>{tied && <p className="hint">Some dates are tied. You make the call.</p>}
      <label className="field">Date<select required value={d} onChange={(x) => setD(x.currentTarget.value)}><option value="">Choose one</option>{r.dates.map((x) => <option key={x} value={x}>{longDate(x)}</option>)}</select></label>
      <Pick opts={opts} setOpts={setOpts} date={d} />
      <label className="field">Voting ends<input type="date" required value={deadline} onChange={(e) => setDeadline(e.currentTarget.value)} /></label>
      <label className="field">Message on the ballot (optional)<textarea rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.currentTarget.value)} /></label>
      <button className="btn primary" disabled={busy}>Start the vote</button>
      <p className="hint">Nobody gets a message until you text them the link.</p>
    </form>
  );
}

function Voting({ r, answers, votes, run, busy, link }: { r: Round; answers: Answer[]; votes: Answer[]; run: Run; busy: boolean; link: string }) {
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
      {r.open && waiting.length > 0 && <div className="row"><button className="btn primary" onClick={() => void shareText(`Fam Time is on for ${longDate(r.date)}! Vote on what we do by ${shortDate(r.deadline)}: ${link}`)}>{votes.length ? "Text a reminder" : "Text the link"}</button></div>}
      <section><h2>Favorites</h2>
        <ul className="tally">{r.options.map((o) => { const f = favs(o); return <li key={o} className={top.includes(o) ? "top" : ""}><Art id={o} /><span><b>{outing(o).name}</b>{f.length ? names(f.map((v) => v.person)) : "No votes yet"}</span><strong>{f.length}</strong></li>; })}</ul></section>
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

function Post({ r, run, busy, option, offers, tied }: { r: Round; run: Run; busy: boolean; option: string; offers: string[]; tied: boolean }) {
  const [o, setO] = useState(option), [t, setT] = useState(outing(option).meet), [e, setE] = useState(""), [n, setN] = useState(""), [k, setK] = useState(offers[0] ?? ""), [w, setW] = useState("");
  const list = DINNERS[outing(o).area] ?? [];
  const people = everyone().map((x) => <option key={x} value={x}>{x}{offers.includes(x) ? " (offered)" : ""}</option>);
  return (
    <form className="panel" onSubmit={(x) => { x.preventDefault(); void run({ action: "post", roundId: r.id, option: o, time: t, dinner: e, note: n, booker: k, treat: w }, "Posted. Everyone can see it at the family link."); }}>
      <h2>Post the plan</h2>{tied && <p className="hint">Outings are tied. You make the call.</p>}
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

/** The next twelve months, as 2027-03. */
const months = () => { const n = new Date(); return Array.from({ length: 12 }, (_, i) => { const d = new Date(n.getFullYear(), n.getMonth() + i, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; }); };

function Create({ run, busy, first, last }: { run: Run; busy: boolean; first: boolean; last: string }) {
  const all = months();
  const [month, setMonth] = useState(all.find((x) => x > last && x > all[0]) ?? all[1]);
  const [dates, setDates] = useSaved<string[]>("fam-new-dates", ["", "", ""]);
  const [deadline, setDeadline] = useSaved("fam-new-by", "");
  const [note, setNote] = useSaved("fam-new-note", "");
  const real = [...new Set(dates.filter(Boolean))].sort();
  return (
    <form className="create" onSubmit={(e) => { e.preventDefault(); void run({ action: "create", month, dates: real, deadline, note }, "It’s live. Now text the link to everyone.").then((ok) => { if (ok) ["dates", "by", "note"].forEach((x) => store.set("fam-new-" + x, "")); }); }}>
      <header>{first ? <h1>Are we doing something?</h1> : <h2>Plan the next one</h2>}<p>Start with the date. You’ll choose the outings to vote on once you know what works.</p></header>
      <label className="field">Month<select value={month} onChange={(e) => setMonth(e.currentTarget.value)}>{all.map((x) => <option key={x} value={x}>{monthName(x)} {x.slice(0, 4)}</option>)}</select></label>
      <fieldset><legend>Possible dates</legend>
        {dates.map((d, i) => <label key={i} className="field"><span className="sr">Date {i + 1}</span><input type="date" value={d} onChange={(e) => setDates(dates.map((x, j) => (j === i ? e.currentTarget.value : x)))} /></label>)}
        {dates.length < 8 && <button type="button" className="btn" onClick={() => setDates([...dates, ""])}>Add another date</button>}</fieldset>
      <label className="field">Answer by<input type="date" required value={deadline} onChange={(e) => setDeadline(e.currentTarget.value)} /></label>
      <label className="field">Message to everyone (optional)<textarea rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.currentTarget.value)} /></label>
      <button className="btn primary" disabled={busy || !real.length}>Ask the family</button>
      <p className="hint">Nobody gets a message until you text them the link.</p>
    </form>
  );
}

function Settings({ link, run, onOut }: { link: string; run: Run; onOut: () => void }) {
  const [copied, setCopied] = useState(false), [old, setOld] = useState(""), [p, setP] = useState("");
  return (
    <details className="settings"><summary>Family link and passcode</summary>
      <label className="field">Family link<input readOnly value={link} onFocus={(e) => e.currentTarget.select()} /></label>
      <div className="row"><button className="btn" onClick={() => void navigator.clipboard.writeText(link).then(() => { setCopied(true); say("ok", "Link copied."); setTimeout(() => setCopied(false), 3000); }).catch(() => say("err", "Couldn’t copy it. Press and hold the link above to copy."))}>{copied ? "Copied" : "Copy link"}</button>
        <Sure label="Make a new link" ask="The link everyone has now will stop working, and you’ll need to text the new one." yes="Yes, make a new link" onYes={() => void run({ action: "newcode" }, "New link made. Text it to everyone.")} /></div>
      <p className="hint">Make a new link if this one gets shared with someone outside the family.</p>
      <form onSubmit={(e) => { e.preventDefault(); void run({ action: "passcode", old, pass: p }, "Passcode changed. Other phones are signed out.").then((ok) => { if (ok) { setOld(""); setP(""); } }); }}>
        <label className="field">Current passcode<input type="password" autoComplete="current-password" value={old} onChange={(e) => setOld(e.currentTarget.value)} /></label>
        <label className="field">New passcode<input type="password" autoComplete="new-password" value={p} onChange={(e) => setP(e.currentTarget.value)} /></label>
        <button className="btn" disabled={!old || !p}>Change passcode</button></form>
      <button className="btn" onClick={() => { void api({ action: "logout" }).catch(() => {}); store.set("fam-token", ""); onOut(); }}>Sign out</button>
    </details>
  );
}
