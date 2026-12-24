import { useEffect, useRef, useState } from "react";
import { HOUSES, drives, homeOf, lookNow, outing } from "./data";
import { Art } from "./Art";
import { MORE } from "./book";

/** Tap an outing anywhere to read its pages from the book. It's a step in the phone's history, so the back button closes it. */
type Open = { id: string; treat: string; me: string };
let tell: ((x: Open | null) => void) | null = null, now: Open | null = null, from = 0;
export const hasMore = (id: string) => id in MORE;
export function openMore(id: string, me = "", treat = "") {
  if (!hasMore(id) || now) return;
  from = scrollY; now = { id, me, treat };
  history.pushState({ ...(history.state ?? {}), more: id }, "", location.hash || undefined);
  tell?.(now);
}
export function MoreSheet() {
  const [x, set] = useState<Open | null>(null), top = useRef<HTMLButtonElement>(null), was = useRef<HTMLElement | null>(null);
  useEffect(() => {
    tell = (y) => { was.current = document.activeElement as HTMLElement; set(y); };
    const f = () => { if (now && !(history.state as { more?: string } | null)?.more) { now = null; set(null); requestAnimationFrame(() => { scrollTo(0, from); was.current?.focus({ preventScroll: true }); }); } };
    addEventListener("popstate", f);
    return () => { tell = null; removeEventListener("popstate", f); };
  }, []);
  useEffect(() => { document.body.classList.toggle("covered", !!x); document.getElementById("rest")?.toggleAttribute("inert", !!x); if (x) top.current?.focus(); }, [x]);
  if (!x) return null;
  const o = outing(x.id), m = MORE[x.id], d = drives(x.id), at = homeOf(x.me), map = `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: `${o.name}, ${o.place}` })}`;
  return (
    <div className="more" role="dialog" aria-modal="true" aria-label={o.name} data-look={lookNow()} onKeyDown={(e) => { if (e.key === "Escape") history.back(); }}>
      <div className="more-top"><button type="button" ref={top} className="btn" onClick={() => history.back()}>Back</button></div>
      <div className="more-in">
        <div className="art"><Art id={x.id} className="plan-art" />{x.treat && <span className="stamp">Paid for!</span>}</div>
        <h1>{o.name}</h1><p className="lead">{m.lead}</p>
        {x.treat && <p className="treat">It’s on {x.treat}.</p>}
        <section><h2>What to do there</h2><ul className="todo">{m.todo.map(([t, s]) => <li key={t}><b>{t}</b>{s}</li>)}</ul></section>
        <section><h2>The details</h2><dl className="facts-list">
          {m.facts.map(([k, v, s]) => <div key={k}><dt>{k.replace("Recommended best time to go", "Best time to go")}</dt><dd>{v}{s && <small>{s}</small>}</dd></div>)}
          {at >= 0 && d.length > 0 && <div><dt>From {HOUSES[at]}</dt><dd>About {d[at]} minutes</dd></div>}
          <div><dt>Where</dt><dd><a href={map} target="_blank" rel="noreferrer">{o.place}</a></dd></div></dl></section>
        {m.tips.map(([t, s]) => <section key={t} className="tip"><h2>{t}</h2><p>{s}</p></section>)}
        {o.url && <a className="btn primary" href={o.url} target="_blank" rel="noreferrer">See their website</a>}
        <p className="hint">From the book, checked in December 2026. Prices and hours can change.</p>
      </div>
    </div>
  );
}
