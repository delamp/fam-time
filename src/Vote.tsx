import { Calendar } from "./Cal";
import { Install, Welcome, canInstall } from "./Install";
import { useCallback, useEffect, useRef, useState } from "react";
import { HOUSES, decided, drives, everyone, style, wearer, faceOf, homeOf, longDate, monthName, outing, shortDate, type FamilyState, type Round } from "./data";
import { Face, Faces, ICONS, IconGrid } from "./Face";
import { Art } from "./Art";
import { ApiError, Loading, ResultCard, Steps, api, changeCount, hush, names, shareText, standalone, store, useAct } from "./shared";

type Draft = { favorite: string; canBook: boolean; dates: string[]; out: boolean; note: string };
const empty: Draft = { favorite: "", canBook: false, dates: [], out: false, note: "" };

export function VotePage({ code: linkCode }: { code?: string }) {
  const [code, setCode] = useState("");
  const [typed, setTyped] = useState("");
  const [state, setState] = useState<FamilyState | null>(null);
  const [error, setError] = useState("");
  const [needCode, setNeedCode] = useState(false);

  const [view, setView] = useState<"next" | "cal">("next");
  const [welcome, setWelcome] = useState(() => canInstall() && !store.get("fam-welcome"));
  const leave = useRef<(() => Promise<boolean>) | null>(null);
  const { busy, act } = useAct();
  const load = useCallback(async (c: string) => {
    const before = changeCount();
    setError("");
    try {
      const s = await api<FamilyState>({ action: "state", code: c, app: standalone() });
      if (changeCount() !== before) return;
      store.set("fam-code", c); setCode(c); setState(s); setError(""); setNeedCode(false);
    } catch (e) {
      const x = e as ApiError;
      setError(x.message);
      if (x.code === "bad_code") setNeedCode(true);
    }
  }, []);
  useEffect(() => {
    const c = (linkCode || store.get("fam-code")).trim().toLowerCase();
    if (c) void load(c); else setNeedCode(true);
  }, [linkCode, load]);
  useEffect(() => {
    if (!code) return;
    const again = () => { if (document.visibilityState === "visible") void load(code); };
    document.addEventListener("visibilitychange", again); addEventListener("online", again);
    return () => { document.removeEventListener("visibilitychange", again); removeEventListener("online", again); };
  }, [code, load]);

  if (needCode) return (
    <main className="page narrow">
      <h1>Cook Fam Time</h1>
      <p>Everyone has their own link. Open the one that was texted to you, or open Fam Time from your home screen.</p>
      <form onSubmit={(e) => { e.preventDefault(); void act("Checking the code…", () => load(typed.trim().toLowerCase().replace(/^.*#/, ""))); }}>
        <label className="field">Or type the last part of your link<input placeholder="name-xxxxxxxx" value={typed} onChange={(e) => setTyped(e.currentTarget.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" /></label>
        {error && typed && <p className="err" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy || !typed.trim()}>{busy ? "Checking…" : "Continue"}</button>
      </form>
    </main>
  );
  if (!state) return (
    <main className="page narrow">
      <h1>Cook Fam Time</h1>
      {error ? <><p className="err" role="alert">{error}</p><button className="btn primary" onClick={() => void load((linkCode || store.get("fam-code")).trim().toLowerCase())}>Try again</button></> : <Loading text="Getting the latest…" />}
    </main>
  );
  if (welcome) return <Welcome me={state.me} onDone={() => { setWelcome(false); scrollTo(0, 0); }} />;
  const show = async (v: "next" | "cal") => { if (v === view || (leave.current && !(await leave.current()))) return; setView(v); scrollTo(0, 0); };
  const Tabs = <nav className="tabs">{([["next", "What’s next"], ["cal", "Our calendar"]] as const).map(([v, t]) => <button key={v} type="button" aria-current={view === v ? "page" : undefined} onClick={() => void show(v)}>{t}</button>)}</nav>;
  if (view === "cal") return <main className="page">{Tabs}<Calendar state={state} code={code} onState={setState} leave={leave} /></main>;
  return (
    <main className="page">
      {Tabs}
      <Current state={state} code={code} onState={setState} onCal={() => void show("cal")} />
      {state.past.length > 0 && (
        <section className="past"><h2>Where we’ve been</h2>
          <ul>{state.past.map((r) => <li key={r.date + r.option}><Art id={r.option} /><span><b>{outing(r.option).name}</b>{shortDate(r.date)}</span></li>)}</ul>
        </section>
      )}
      <Install />
      <MyIcon me={state.me} code={code} onState={setState} />
      <p className="hint">You’re signed in as {state.me}. Not {state.me}? Open your own link instead.</p>
      {store.get("fam-token") && <a className="btn" href="#admin">Manage votes</a>}
    </main>
  );
}

/** Swap your icon for any free one on the list. */
function MyIcon({ me, code, onState }: { me: string; code: string; onState: (s: FamilyState) => void }) {
  const [open, setOpen] = useState(false), { busy, act } = useAct();
  const pick = (id: string) => void act("Changing your icon…", async () => { onState(await api<FamilyState>({ action: "face", code, face: id })); setOpen(false); return "That’s you now."; });
  return (
    <section className="myicon" inert={busy} aria-busy={busy}>
      <div className="as"><Face who={me} /><button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Keep this one" : "Change my icon"}</button></div>
      {open && <IconGrid ids={ICONS.map((x) => x.id).filter((x) => !style().hidden.includes(x) || faceOf(me) === x)} on={(x) => faceOf(me) === x} off={(x) => { const w = wearer(x); return w && w !== me ? w : ""; }} onPick={pick} />}
    </section>
  );
}

function Current({ state, code, onState, onCal }: { state: FamilyState; code: string; onState: (s: FamilyState) => void; onCal: () => void }) {
  const r = state.round;
  if (!r) return <section className="quiet"><Face who={state.me} big /><h1>Hi, {state.me}. Nothing to answer yet.</h1><p>You’ll get a text when it’s time to pick a date. Until then, mark the days you’re free.</p><button className="btn primary" onClick={onCal}>Mark my free days</button></section>;
  if (r.stage === "posted" && r.result) return <ResultCard r={r.result} />;
  const m = monthName(r.month);
  if (r.stage === "skipped") return <section className="quiet"><h1>We’re skipping {m}</h1><p>You’ll get a text when it’s time to find the next date.</p><button className="btn" onClick={onCal}>Mark my free days</button></section>;
  if (!r.open) return (
    <section className="quiet"><Steps at={r.stage === "dates" ? 0 : 1} skip={!!decided(r)} /><h1>{r.stage === "dates" ? "We’re settling on a date" : "Voting has closed"}</h1>
      <p>{state.voted.length} of {everyone().length} people answered. {r.stage === "dates" ? (decided(r) ? "The plan will show up here soon." : "The vote opens here once the date is set.") : `The plan for ${longDate(r.date)} will show up here.`}</p></section>
  );
  return <Ballot key={r.id + r.stage} r={r} state={state} code={code} onState={onState} />;
}

function Ballot({ r, state, code, onState }: { r: Round; state: FamilyState; code: string; onState: (s: FamilyState) => void }) {
  const finding = r.stage === "dates", m = monthName(r.month), set = finding ? decided(r) : "";
  const me = state.me, mine = state.mine, key = `fam-${r.stage}-${r.id}-${me}`;
  // Days they already marked free on the calendar start out ticked.
  const marked = finding ? r.dates.filter((x) => state.free.some((f) => f.person === me && x.startsWith(f.month) && f.days.includes(Number(x.slice(8))))) : [];
  const from = (): Draft => (mine ? { favorite: mine.favorite, canBook: mine.canBook, dates: mine.dates, out: finding && !mine.dates.length, note: mine.note } : { ...empty, dates: marked });
  const kept = () => { try { return JSON.parse(store.get(key) || "null") as Draft | null; } catch { return null; } };
  const [d, setD] = useState<Draft>(() => kept() ?? from());
  const [editing, setEditing] = useState(() => !mine || !!kept());
  const { busy, act } = useAct();
  const [error, setError] = useState("");
  const [failed, setFailed] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);
  const change = (p: Partial<Draft>) => { const x = { ...d, ...p }; setD(x); store.set(key, JSON.stringify(x)); setError(""); setFailed(false); };

  async function send() {
    const stop = (id: string, t: string) => { setError(t); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
    if (finding && !d.dates.length && !d.out) return stop("when", `Tap the dates that work, or tap “I can’t make ${m}.”`);
    if (!finding && !d.favorite) return stop("what", "Pick a favorite outing.");
    setError(""); setFailed(false);
    await act("Sending your answer…", async () => {
      try {
        const s = await api<FamilyState>({ action: r.stage, code, roundId: r.id, favorite: d.favorite, canBook: d.canBook, dates: d.dates, note: d.note });
        store.set(key, ""); setEditing(false); onState(s);
        window.scrollTo({ top: 0 }); setTimeout(() => top.current?.focus(), 0);
        return "Saved. You’re all set.";
      } catch (e) {
        const x = e as ApiError;
        if (x.code === "closed") { onState(await api<FamilyState>({ action: "state", code }).catch(() => state)); throw x; }
        setFailed(true); setError(x.code === "offline" ? `${navigator.onLine ? "That didn’t go through." : "You’re offline."} Your answers are still here.` : x.message); hush();
      }
    });
  }

  const waiting = everyone().filter((h) => !state.voted.includes(h));
  if (!editing) {
    const days = d.dates.length ? names(d.dates.map(shortDate)) : `Can’t make ${m}`;
    const line = finding ? (d.dates.length ? `${me} can make ${days}.` : `${me} can’t make ${m}.`) : `${me} voted for ${outing(d.favorite).name}.${d.canBook ? " I can book it." : ""}`;
    return (
      <section className="done">
        <Steps at={finding ? 0 : 1} skip={!!set} />
        <Face who={me} big /><h1 ref={top} tabIndex={-1}><i className="tick" aria-hidden="true">✓</i>Got it, {me}</h1>
        {finding ? <p className="when-mine"><b>{days}</b></p> : <div className="mine"><Art id={d.favorite} /><div><b>{outing(d.favorite).name}</b><span>{d.canBook ? "You offered to book it" : longDate(r.date)}</span></div></div>}
        {mine && <p className="hint">Saved {new Date(mine.at).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" })}. You don’t need to send it again.</p>}
        <Faces l={everyone().filter((p) => state.voted.includes(p))} />
        <p>{waiting.length ? `Still waiting on ${names([...waiting])}.` : "Everyone has answered."} {finding && !set ? "Once we have a date, you’ll vote on what to do right here." : "The plan will show up right here."}</p>
        <button className="btn" onClick={() => setEditing(true)}>Change my answer</button>
        <button className="btn" onClick={() => void shareText(line)}>Text it to the family</button>
      </section>
    );
  }
  const at = homeOf(me);
  return (
    <form className="ballot" inert={busy} aria-busy={busy} onSubmit={(e) => { e.preventDefault(); void send(); }}>
      <header><Steps at={finding ? 0 : 1} skip={!!set} /><Face who={me} big /><h1>{finding ? `${me}, are we on for ${m}?` : `${me}, what should we do?`}</h1><p>{finding ? `Answer by ${longDate(r.deadline)}.${set ? "" : " Once we have a date, we’ll vote on what to do."}` : `We’re on for ${longDate(r.date)}. Vote by ${longDate(r.deadline)}. One vote each.`}</p>{r.note && <p className="note">{r.note}</p>}{set && <Going id={set} />}</header>
      {!finding && <fieldset id="what"><legend>Your favorite</legend>
        <div className="cards">{r.options.map((id) => { const x = outing(id); return (
          <div key={id} className={"card" + (d.favorite === id ? " on" : "")}>
            <label><input type="radio" name="fav" checked={d.favorite === id} onChange={() => change({ favorite: id })} />
              <Art id={id} />
              <span className="card-text"><b>{x.name}</b>
                {x.lead && <span>{x.lead}</span>}
                {x.cost && <span className="facts">{[x.cost, x.io, at >= 0 && drives(id).length ? `${drives(id)[at]} min from ${HOUSES[at]}` : "", x.kid].filter(Boolean).map((f) => <span key={f}>{f}</span>)}</span>}
              </span></label>
            {x.url && <a href={x.url} target="_blank" rel="noreferrer">See their website</a>}
          </div>); })}</div>
      </fieldset>}
      {finding && <fieldset id="when"><legend>Dates that work</legend><p className="hint">{marked.length > 0 && !mine ? "We ticked the days you marked free. Change anything you need to." : "Tap every one you could make."}</p>
        <div className="dates">{r.dates.map((x) => (
          <label key={x} className="pick"><input type="checkbox" checked={d.dates.includes(x)} onChange={(e) => change({ out: false, dates: e.currentTarget.checked ? [...d.dates, x].sort() : d.dates.filter((y) => y !== x) })} /><span>{longDate(x)}</span></label>
        ))}
          <label className="pick"><input type="checkbox" checked={d.out} onChange={(e) => change({ out: e.currentTarget.checked, dates: [] })} /><span>I can’t make {m}</span></label></div>
      </fieldset>}
      {!finding && <fieldset><legend>Want to book it?</legend><label className="pick"><input type="checkbox" checked={d.canBook} onChange={(e) => change({ canBook: e.currentTarget.checked })} /><span>I can book it for everyone</span></label></fieldset>}
      <label className="field">Anything we should know? (optional)<textarea rows={2} maxLength={280} value={d.note} onChange={(e) => change({ note: e.currentTarget.value })} /></label>
      <div className="send">
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy}>{busy ? <><i className="spin" />Sending…</> : failed ? "Try again" : (finding ? "Send my dates" : "Send my vote")}</button>
      </div>
    </form>
  );
}

/** What we're doing, when it's already decided. */
export function Going({ id }: { id: string }) {
  const x = outing(id);
  return <div className="going"><Art id={id} /><div><b>{x.name}</b>{x.lead && <span>{x.lead}</span>}{x.cost && <span>{x.cost}</span>}</div></div>;
}
