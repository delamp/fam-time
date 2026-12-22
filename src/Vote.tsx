import { Install } from "./Install";
import { useCallback, useEffect, useRef, useState } from "react";
import { HOUSES, PEOPLE, drives, everyone, homeOf, longDate, monthName, outing, shortDate, type FamilyState, type Round } from "./data";
import { Art } from "./Art";
import { ApiError, ResultCard, Steps, api, names, shareText, store } from "./shared";

type Draft = { person: string; favorite: string; canBook: boolean; dates: string[]; out: boolean; note: string; sent?: boolean };
const empty: Draft = { person: "", favorite: "", canBook: false, dates: [], out: false, note: "" };

export function VotePage({ code: linkCode }: { code?: string }) {
  const [code, setCode] = useState("");
  const [typed, setTyped] = useState("");
  const [state, setState] = useState<FamilyState | null>(null);
  const [error, setError] = useState("");
  const [needCode, setNeedCode] = useState(false);

  const load = useCallback(async (c: string) => {
    try {
      const s = await api<FamilyState>({ action: "state", code: c });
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
    document.addEventListener("visibilitychange", again);
    return () => document.removeEventListener("visibilitychange", again);
  }, [code, load]);

  if (needCode) return (
    <main className="page narrow">
      <h1>Cook Fam Time</h1>
      <p>Open the link from the family text, or type the family code from it.</p>
      <form onSubmit={(e) => { e.preventDefault(); void load(typed.trim().toLowerCase()); }}>
        <label className="field">Family code<input value={typed} onChange={(e) => setTyped(e.currentTarget.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" /></label>
        {error && typed && <p className="err" role="alert">{error}</p>}
        <button className="btn primary" disabled={!typed.trim()}>Continue</button>
      </form>
    </main>
  );
  if (!state) return (
    <main className="page narrow">
      <h1>Cook Fam Time</h1>
      {error ? <><p className="err" role="alert">{error}</p><button className="btn" onClick={() => location.reload()}>Try again</button></> : <p role="status">Loading…</p>}
    </main>
  );
  return (
    <main className="page">
      <Current state={state} code={code} onState={setState} />
      {state.past.length > 0 && (
        <section className="past"><h2>Where we’ve been</h2>
          <ul>{state.past.map((r) => <li key={r.date + r.option}><Art id={r.option} /><span><b>{outing(r.option).name}</b>{shortDate(r.date)}</span></li>)}</ul>
        </section>
      )}
      <Install />
      {store.get("fam-token") && <a className="btn" href="#admin">Manage votes</a>}
    </main>
  );
}

function Current({ state, code, onState }: { state: FamilyState; code: string; onState: (s: FamilyState) => void }) {
  const r = state.round;
  if (!r) return <section className="quiet"><h1>Nothing to answer yet</h1><p>You’ll get a text when it’s time to find a date.</p></section>;
  if (r.stage === "posted" && r.result) return <ResultCard r={r.result} />;
  const m = monthName(r.month);
  if (r.stage === "skipped") return <section className="quiet"><h1>We’re skipping {m}</h1><p>You’ll get a text when it’s time to find the next date.</p></section>;
  if (!r.open) return (
    <section className="quiet"><Steps at={r.stage === "dates" ? 0 : 1} /><h1>{r.stage === "dates" ? "We’re settling on a date" : "Voting has closed"}</h1>
      <p>{state.voted.length} of {everyone().length} people answered. {r.stage === "dates" ? "The vote opens here once the date is set." : `The plan for ${longDate(r.date)} will show up here.`}</p></section>
  );
  return <Ballot key={r.id + r.stage} r={r} state={state} code={code} onState={onState} />;
}

function Ballot({ r, state, code, onState }: { r: Round; state: FamilyState; code: string; onState: (s: FamilyState) => void }) {
  const finding = r.stage === "dates", m = monthName(r.month);
  const key = `fam-${r.stage}-${r.id}`;
  const [d, setD] = useState<Draft>(empty);
  const [editing, setEditing] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [clash, setClash] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const s = JSON.parse(store.get(key) || "null") as Draft | null;
      if (s) { setD(s); setEditing(!(s.sent && state.voted.includes(s.person))); }
      else { const h = store.get("fam-person"); if (everyone().includes(h)) setD({ ...empty, person: h }); }
    } catch { /* start fresh */ }
    // Only when a new vote opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const change = (p: Partial<Draft>) => { const x = { ...d, ...p, sent: false }; setD(x); store.set(key, JSON.stringify(x)); setError(""); setClash(false); };

  async function send(replace = false) {
    if (!d.person) return setError("Pick your name first.");
    if (finding && !d.dates.length && !d.out) return setError(`Tap the dates that work, or tap “I can’t make ${m}.”`);
    if (!finding && !d.favorite) return setError("Pick a favorite outing.");
    setBusy(true); setError("");
    let device = store.get("fam-device");
    if (!device) { device = crypto.randomUUID(); store.set("fam-device", device); }
    try {
      const s = await api<FamilyState>({ action: r.stage, code, roundId: r.id, device, replace, person: d.person, favorite: d.favorite, canBook: d.canBook, dates: d.dates, note: d.note });
      store.set(key, JSON.stringify({ ...d, sent: true })); store.set("fam-person", d.person);
      setD({ ...d, sent: true }); setEditing(false); setClash(false); onState(s);
      window.scrollTo({ top: 0 }); setTimeout(() => top.current?.focus(), 0);
    } catch (e) {
      const x = e as ApiError;
      if (x.code === "already") setClash(true);
      if (x.code === "closed") onState(await api<FamilyState>({ action: "state", code }).catch(() => state));
      setError(x.message);
    } finally { setBusy(false); }
  }

  const waiting = everyone().filter((h) => !state.voted.includes(h));
  if (!editing) {
    const days = d.dates.length ? names(d.dates.map(shortDate)) : `Can’t make ${m}`;
    const line = finding ? (d.dates.length ? `${d.person} can make ${days}.` : `${d.person} can’t make ${m}.`) : `${d.person} voted for ${outing(d.favorite).name}.${d.canBook ? " I can book it." : ""}`;
    return (
      <section className="done">
        <Steps at={finding ? 0 : 1} />
        <h1 ref={top} tabIndex={-1}>Got it, {d.person}</h1>
        {finding ? <p className="when-mine"><b>{days}</b></p> : <div className="mine"><Art id={d.favorite} /><div><b>{outing(d.favorite).name}</b><span>{d.canBook ? "You offered to book it" : longDate(r.date)}</span></div></div>}
        <p>{waiting.length ? `Still waiting on ${names([...waiting])}.` : "Everyone has answered."} {finding ? "Once we have a date, you’ll vote on what to do at this same link." : "The plan will show up at this same link."}</p>
        <button className="btn" onClick={() => setEditing(true)}>Change my answer</button>
        {waiting.length > 0 && <button className="btn" onClick={() => { setD(empty); store.set(key, ""); setEditing(true); window.scrollTo({ top: 0 }); }}>Someone else is answering on this phone</button>}
        <button className="btn" onClick={() => void shareText(line)}>Text it to the family</button>
      </section>
    );
  }
  const at = homeOf(d.person);
  return (
    <form className="ballot" onSubmit={(e) => { e.preventDefault(); void send(); }}>
      <header><Steps at={finding ? 0 : 1} /><h1>{finding ? `Are we on for ${m}?` : "What should we do?"}</h1><p>{finding ? `Answer by ${longDate(r.deadline)}. Once we have a date, we’ll vote on what to do.` : `We’re on for ${longDate(r.date)}. Vote by ${longDate(r.deadline)}. One vote each.`}</p>{r.note && <p className="note">{r.note}</p>}</header>
      <fieldset><legend>Who’s answering?</legend>
        {PEOPLE.map((l, i) => (
          <div key={HOUSES[i]} className="home"><h3 id={"h" + i}>{HOUSES[i]}</h3>
            <div className="houses" role="group" aria-labelledby={"h" + i}>{l.map((h) => (
              <label key={h} className="pick"><input type="radio" name="person" checked={d.person === h} onChange={() => change({ person: h })} /><span>{h}</span></label>
            ))}</div></div>
        ))}
      </fieldset>
      {!finding && <fieldset><legend>Your favorite</legend>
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
      {finding && <fieldset><legend>Dates that work</legend><p className="hint">Tap every one you could make.</p>
        <div className="dates">{r.dates.map((x) => (
          <label key={x} className="pick"><input type="checkbox" checked={d.dates.includes(x)} onChange={(e) => change({ out: false, dates: e.currentTarget.checked ? [...d.dates, x].sort() : d.dates.filter((y) => y !== x) })} /><span>{longDate(x)}</span></label>
        ))}
          <label className="pick"><input type="checkbox" checked={d.out} onChange={(e) => change({ out: e.currentTarget.checked, dates: [] })} /><span>I can’t make {m}</span></label></div>
      </fieldset>}
      {!finding && <fieldset><legend>Want to book it?</legend><label className="pick"><input type="checkbox" checked={d.canBook} onChange={(e) => change({ canBook: e.currentTarget.checked })} /><span>I can book it for everyone</span></label></fieldset>}
      <label className="field">Anything we should know? (optional)<textarea rows={2} maxLength={280} value={d.note} onChange={(e) => change({ note: e.currentTarget.value })} /></label>
      <div className="send">
        {error && <p className="err" role="alert">{error}</p>}
        {clash ? <button type="button" className="btn primary" disabled={busy} onClick={() => void send(true)}>Replace {d.person}’s answer</button>
          : <button className="btn primary" disabled={busy}>{busy ? "Sending…" : (finding ? "Send my dates" : "Send my vote")}</button>}
      </div>
    </form>
  );
}
