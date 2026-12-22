import { useCallback, useEffect, useState, type FormEvent } from "react";
import { DINNERS, HOUSES, OUTINGS, PEOPLE, clock, everyone, longDate, outing, seasonIndex, shortDate, type AdminState, type Round, type Vote } from "./data";
import { Art } from "./Art";
import { ApiError, ResultCard, api, names, resultText, shareText, store } from "./shared";

type Run = (body: Record<string, unknown>, done?: string) => Promise<boolean>;

export function AdminPage() {
  const [s, setS] = useState<AdminState | null>(null);
  const [mode, setMode] = useState<"load" | "login" | "setup" | "in">("load");
  const [key, setKey] = useState("");
  const [pass, setPass] = useState("");
  const [again, setAgain] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const k = new URLSearchParams(location.hash.slice(1)).get("setup") ?? "";
    if (k) { setKey(k); setMode("setup"); return; }
    if (!store.get("fam-token")) { setMode("login"); return; }
    api<AdminState>({ action: "admin" }).then((x) => { setS(x); setMode("in"); }).catch((e: ApiError) => { setMode("login"); if (e.code !== "signin") setError(e.message); });
  }, []);
  const run: Run = useCallback(async (body, done = "") => {
    setBusy(true); setError(""); setMsg("");
    try { setS(await api<AdminState>(body)); setMode("in"); setMsg(done); return true; }
    catch (e) { const x = e as ApiError; setError(x.message); if (x.code === "signin") setMode("login"); if (x.code === "used") { history.replaceState(null, "", "#admin"); setMode("login"); } return false; }
    finally { setBusy(false); }
  }, []);
  // Show the newest votes when you come back to the page.
  useEffect(() => {
    if (mode !== "in") return;
    const f = () => { if (document.visibilityState === "visible") api<AdminState>({ action: "admin" }).then(setS).catch(() => {}); };
    document.addEventListener("visibilitychange", f);
    const t = setInterval(f, 45000);
    return () => { document.removeEventListener("visibilitychange", f); clearInterval(t); };
  }, [mode]);

  async function enter(e: FormEvent) {
    e.preventDefault();
    if (mode === "setup") {
      if (pass !== again) return setError("Those don’t match. Type the same passcode twice.");
      if (await run({ action: "setup", key, pass }, "You’re all set. Start the first vote below.")) history.replaceState(null, "", "#admin");
    } else await run({ action: "login", pass });
    setPass(""); setAgain("");
  }

  if (mode === "load") return <main className="page narrow"><h1>Manage Fam Time</h1><p role="status">Loading…</p></main>;
  if (mode !== "in" || !s) return (
    <main className="page narrow"><h1>{mode === "setup" ? "Choose your passcode" : "Manage Fam Time"}</h1>
      <p>{mode === "setup" ? "Only people with this passcode can see votes and post plans. Use at least 6 characters." : "Enter your passcode. Forgot it? Open your Google Sheet and use the Fam Time menu to reset it."}</p>
      <form onSubmit={(e) => void enter(e)}>
        <label className="field">Passcode<input type="password" value={pass} onChange={(e) => setPass(e.currentTarget.value)} autoComplete={mode === "setup" ? "new-password" : "current-password"} /></label>
        {mode === "setup" && <label className="field">Type it again<input type="password" value={again} onChange={(e) => setAgain(e.currentTarget.value)} autoComplete="new-password" /></label>}
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy || !pass}>{mode === "setup" ? "Save passcode" : "Sign in"}</button>
      </form></main>
  );
  const link = `${location.origin}${location.pathname}#k=${s.code}`;
  const r = s.round;
  return (
    <main className="page admin">
      {(msg || error) && <p className={error ? "err toast" : "ok toast"} role="status">{error || msg}</p>}
      {r && r.status !== "posted" ? <Live key={r.id} r={r} votes={s.votes} run={run} busy={busy} link={link} /> : (
        <>{r?.result && <><ResultCard r={r.result} /><div className="row"><button className="btn" onClick={() => void shareText(`${resultText(r.result!)} Details: ${link}`)}>Text the plan</button><Again r={r} run={run} label="Undo and vote again" /></div></>}
          <Create run={run} busy={busy} first={!r} /></>
      )}
      <a className="btn" href={`#k=${s.code}`}>See what the family sees</a>
      <Settings link={link} run={run} onOut={() => { setS(null); setMode("login"); }} />
    </main>
  );
}

function Live({ r, votes, run, busy, link }: { r: Round; votes: Vote[]; run: Run; busy: boolean; link: string }) {
  const waiting = everyone().filter((h) => !votes.some((v) => v.person === h));
  const dateCount = (d: string) => votes.filter((v) => v.dates.includes(d));
  const best = Math.max(0, ...r.dates.map((d) => dateCount(d).length));
  const topDates = best ? r.dates.filter((d) => dateCount(d).length === best) : [];
  // The date comes first; the outing is the favorite among everyone who voted.
  const favCount = (o: string) => votes.filter((v) => v.favorite === o);
  const most = Math.max(0, ...r.options.map((o) => favCount(o).length));
  const topOuts = most ? r.options.filter((o) => favCount(o).length === most) : [];
  const [posting, setPosting] = useState(false);
  const ask = `Fam Time vote! Pick our next outing and the dates that work by ${shortDate(r.deadline)}: ${link}`;
  return (
    <>
      <header><h1>{votes.length} of {everyone().length} people voted</h1>
        <p>{r.status === "open" ? `Voting is open until ${longDate(r.deadline)}.` : "Voting is closed."}{waiting.length > 0 && ` Waiting on ${names([...waiting])}.`}</p></header>
      {r.status === "open" && waiting.length > 0 && <div className="row"><button className="btn primary" onClick={() => void shareText(ask)}>{votes.length ? "Text a reminder" : "Text the link"}</button></div>}
      <section><h2>Favorites</h2>
        <ul className="tally">{r.options.map((o) => { const f = favCount(o); return <li key={o} className={topOuts.includes(o) ? "top" : ""}><Art id={o} /><span><b>{outing(o).name}</b>{f.length ? names(f.map((v) => v.person)) : "No votes yet"}</span><strong>{f.length}</strong></li>; })}</ul></section>
      <section><h2>Dates</h2>
        <ul className="tally">{r.dates.map((d) => { const f = dateCount(d); return <li key={d} className={topDates.includes(d) ? "top" : ""}><span><b>{longDate(d)}</b>{f.length ? names(f.map((v) => v.person)) : "Nobody yet"}</span><strong>{f.length}</strong></li>; })}</ul></section>
      {votes.some((v) => v.note) && <section><h2>Notes</h2>{votes.filter((v) => v.note).map((v) => <p key={v.person}><b>{v.person}:</b> {v.note}</p>)}</section>}
      {posting ? <Post r={r} run={run} busy={busy} option={topOuts[0] ?? ""} date={topDates[0] ?? ""} tie={[topDates.length > 1 && votes.length ? "Dates are tied." : "", topOuts.length > 1 ? "Outings are tied." : ""].filter(Boolean).join(" ")} />
        : <div className="row"><button className="btn primary" onClick={() => setPosting(true)} disabled={!votes.length}>Pick the winner</button>
          {r.status === "open" ? <button className="btn" disabled={busy} onClick={() => void run({ action: "close", roundId: r.id }, "Voting is closed.")}>Close voting</button> : <Again r={r} run={run} label="Open voting again" />}</div>}
      <EnterVote r={r} votes={votes} run={run} busy={busy} />
      <details><summary>Delete this vote</summary><p>This removes the outing choices and everyone’s answers. It can’t be undone.</p>
        <button className="btn danger" disabled={busy} onClick={() => void run({ action: "delete", roundId: r.id }, "Vote deleted.")}>Delete it for good</button></details>
    </>
  );
}

function Post({ r, run, busy, option, date, tie }: { r: Round; run: Run; busy: boolean; option: string; date: string; tie: string }) {
  const [o, setO] = useState(option), [d, setD] = useState(date), [t, setT] = useState(outing(option).meet), [e, setE] = useState(""), [n, setN] = useState("");
  const list = DINNERS[outing(o).area] ?? [];
  return (
    <form className="panel" onSubmit={(x) => { x.preventDefault(); void run({ action: "post", roundId: r.id, option: o, date: d, time: t, dinner: e, note: n }, "Posted. Everyone can see it at the family link."); }}>
      <h2>Post the plan</h2>{tie && <p className="hint">{tie} You make the call.</p>}
      <label className="field">Outing<select required value={o} onChange={(x) => { setO(x.currentTarget.value); setT(outing(x.currentTarget.value).meet); setE(""); }}><option value="">Choose one</option>{r.options.map((x) => <option key={x} value={x}>{outing(x).name}</option>)}</select></label>
      <label className="field">Date<select required value={d} onChange={(x) => setD(x.currentTarget.value)}><option value="">Choose one</option>{r.dates.map((x) => <option key={x} value={x}>{longDate(x)}</option>)}</select></label>
      <label className="field">Meet there at<input type="time" required value={t} onChange={(x) => setT(x.currentTarget.value)} /></label>
      <label className="field">Food after (optional)<input maxLength={90} value={e} onChange={(x) => setE(x.currentTarget.value)} /></label>
      {list.length > 0 && <div className="chips">{list.map((x) => <button type="button" key={x} aria-pressed={e === x} onClick={() => setE(e === x ? "" : x)}>{x}</button>)}</div>}
      <label className="field">Note to everyone (optional)<textarea rows={2} maxLength={400} value={n} onChange={(x) => setN(x.currentTarget.value)} /></label>
      <button className="btn primary" disabled={busy}>Post it</button>
    </form>
  );
}

function EnterVote({ r, votes, run, busy }: { r: Round; votes: Vote[]; run: Run; busy: boolean }) {
  const [h, setH] = useState(""), [f, setF] = useState(""), [d, setD] = useState<string[]>([]);
  const old = votes.find((v) => v.person === h);
  return (
    <details><summary>Enter a vote for someone</summary><p>For when someone just texts you their answer.</p>
      <form onSubmit={(e) => { e.preventDefault(); void run({ action: "enter", roundId: r.id, person: h, favorite: f, dates: d, note: old?.note ?? "" }, `${h}’s vote is saved.`).then((ok) => { if (ok) { setH(""); setF(""); setD([]); } }); }}>
        <label className="field">Who<select required value={h} onChange={(e) => { const v = votes.find((x) => x.person === e.currentTarget.value); setH(e.currentTarget.value); setF(v?.favorite ?? ""); setD(v?.dates ?? []); }}><option value="">Choose one</option>{PEOPLE.map((l, i) => <optgroup key={HOUSES[i]} label={HOUSES[i]}>{l.map((x) => <option key={x} value={x}>{x}{votes.some((v) => v.person === x) ? " (voted)" : ""}</option>)}</optgroup>)}</select></label>
        <label className="field">Favorite<select required value={f} onChange={(e) => setF(e.currentTarget.value)}><option value="">Choose one</option>{r.options.map((x) => <option key={x} value={x}>{outing(x).name}</option>)}</select></label>
        <div className="dates">{r.dates.map((x) => <label key={x} className="pick"><input type="checkbox" checked={d.includes(x)} onChange={(e) => setD(e.currentTarget.checked ? [...d, x] : d.filter((y) => y !== x))} /><span>{longDate(x)}</span></label>)}</div>
        <button className="btn primary" disabled={busy}>{old ? "Update vote" : "Save vote"}</button>
        {old && <button type="button" className="btn" disabled={busy} onClick={() => void run({ action: "unvote", roundId: r.id, person: h }, `${h}’s vote is removed.`).then(() => { setH(""); setF(""); setD([]); })}>Remove vote</button>}
      </form></details>
  );
}

function Again({ r, run, label }: { r: Round; run: Run; label: string }) {
  const [on, setOn] = useState(false), [d, setD] = useState("");
  if (!on) return <button className="btn" onClick={() => setOn(true)}>{label}</button>;
  return <form className="panel" onSubmit={(e) => { e.preventDefault(); void run({ action: "reopen", roundId: r.id, deadline: d }, "Voting is open again."); }}>
    <label className="field">New voting deadline<input type="date" required value={d} onChange={(e) => setD(e.currentTarget.value)} /></label><button className="btn primary">Open voting</button></form>;
}

function Create({ run, busy, first }: { run: Run; busy: boolean; first: boolean }) {
  const [dates, setDates] = useState<string[]>(["", "", ""]);
  const [opts, setOpts] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [deadline, setDeadline] = useState("");
  const [host, setHost] = useState("");
  const [note, setNote] = useState("");
  const real = [...new Set(dates.filter(Boolean))].sort();
  const si = real.length ? seasonIndex(real[0]) : -1;
  const fit = (s: string) => (si < 0 ? "" : s[si] === "B" ? "Best now" : s[si] === "G" ? "Good now" : "Off season");
  const rank = (s: string) => (si < 0 ? 0 : s[si] === "B" ? 0 : s[si] === "G" ? 1 : 2);
  const toggle = (id: string) => setOpts(opts.includes(id) ? opts.filter((x) => x !== id) : opts.length < 6 ? [...opts, id] : opts);
  const group = (g: string, t: string) => (
    <><h3>{t}</h3><div className="outings">{OUTINGS.filter((x) => x.group === g).sort((a, b) => rank(a.seasons) - rank(b.seasons)).map((x) => (
      <label key={x.id} className="outing"><input type="checkbox" checked={opts.includes(x.id)} onChange={() => toggle(x.id)} disabled={!opts.includes(x.id) && opts.length >= 6} /><Art id={x.id} /><span><b>{x.name}</b><i>{[fit(x.seasons), x.io].filter(Boolean).join(", ")}</i></span></label>
    ))}</div></>
  );
  return (
    <form className="create" onSubmit={(e) => { e.preventDefault(); void run({ action: "create", dates: real, options: opts, deadline, host, note }, "The vote is live. Text the link to everyone.").then((ok) => { if (ok) window.scrollTo({ top: 0 }); }); }}>
      <header>{first ? <h1>Start a vote</h1> : <h2>Start the next vote</h2>}<p>Three dates and three outings works well.</p></header>
      <fieldset><legend>Possible dates</legend>
        {dates.map((d, i) => <label key={i} className="field"><span className="sr">Date {i + 1}</span><input type="date" value={d} onChange={(e) => setDates(dates.map((x, j) => (j === i ? e.currentTarget.value : x)))} /></label>)}
        {dates.length < 8 && <button type="button" className="btn" onClick={() => setDates([...dates, ""])}>Add another date</button>}</fieldset>
      <fieldset><legend>Outings to vote on</legend><p className="hint" role="status">{opts.length} picked. Choose 2 to 6.{si < 0 && " Add a date first to see what’s in season."}</p>
        {opts.filter((x) => x.startsWith("custom:")).map((x) => <p key={x} className="own"><b>{x.slice(7)}</b><button type="button" onClick={() => toggle(x)}>Remove</button></p>)}
        {group("fam", "Fam Time")}{group("two", "Just The Two of Us")}
        <div className="add"><label className="field">Something else<input maxLength={80} value={custom} onChange={(e) => setCustom(e.currentTarget.value)} /></label>
          <button type="button" className="btn" disabled={custom.trim().length < 2 || opts.length >= 6} onClick={() => { toggle("custom:" + custom.trim()); setCustom(""); }}>Add it</button></div></fieldset>
      <label className="field">Voting ends<input type="date" required value={deadline} onChange={(e) => setDeadline(e.currentTarget.value)} /></label>
      <label className="field">Who’s hosting? (optional)<select value={host} onChange={(e) => setHost(e.currentTarget.value)}><option value="">Nobody yet</option>{HOUSES.map((h) => <option key={h}>{h}</option>)}</select></label>
      <label className="field">Message on the ballot (optional)<textarea rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.currentTarget.value)} /></label>
      <button className="btn primary" disabled={busy}>Start the vote</button>
      <p className="hint">Nobody gets a message until you text them the link.</p>
    </form>
  );
}

function Settings({ link, run, onOut }: { link: string; run: Run; onOut: () => void }) {
  const [copied, setCopied] = useState(false), [old, setOld] = useState(""), [p, setP] = useState("");
  return (
    <details className="settings"><summary>Family link and passcode</summary>
      <label className="field">Family link<input readOnly value={link} onFocus={(e) => e.currentTarget.select()} /></label>
      <div className="row"><button className="btn" onClick={() => void navigator.clipboard.writeText(link).then(() => setCopied(true)).catch(() => {})}>{copied ? "Copied" : "Copy link"}</button>
        <button className="btn" onClick={() => void run({ action: "newcode" }, "New link made. The old one no longer works.")}>Make a new link</button></div>
      <p className="hint">Make a new link if this one gets shared with someone outside the family.</p>
      <form onSubmit={(e) => { e.preventDefault(); void run({ action: "passcode", old, pass: p }, "Passcode changed. Other phones are signed out.").then((ok) => { if (ok) { setOld(""); setP(""); } }); }}>
        <label className="field">Current passcode<input type="password" autoComplete="current-password" value={old} onChange={(e) => setOld(e.currentTarget.value)} /></label>
        <label className="field">New passcode<input type="password" autoComplete="new-password" value={p} onChange={(e) => setP(e.currentTarget.value)} /></label>
        <button className="btn" disabled={!old || !p}>Change passcode</button></form>
      <button className="btn" onClick={() => void api({ action: "logout" }).catch(() => {}).then(() => { store.set("fam-token", ""); onOut(); })}>Sign out</button>
    </details>
  );
}
