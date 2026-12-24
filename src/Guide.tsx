import { useEffect, useRef, useState } from "react";
import { longDate, lookNow } from "./data";
import { store } from "./shared";
import { RankRow } from "./Ui";

/** The first picture is drawn here, not saved as a file, so it can show our own special days without putting them on a public page. */
function First() {
  const box = useRef<HTMLDivElement>(null), [w, setW] = useState(0);
  useEffect(() => { const f = () => setW(box.current?.clientWidth ?? 0), o = new ResizeObserver(f); f(); o.observe(box.current!); return () => o.disconnect(); }, []);
  return (
    <div className="live" ref={box} inert aria-hidden="true"><div style={{ transform: `scale(${w / 393})` }}><p>Tap your favorite day first, then your second and third. Then tap any others that work.</p>
      <div className="dates">{["02", "09", "10", "16", "23", "24"].map((d) => <RankRow key={d} id={`2027-01-${d}`} list={["2027-01-23", "2027-01-16", "2027-01-09"]} label={longDate(`2027-01-${d}`)} onTap={() => {}} />)}</div></div></div>
  );
}
/** The other pictures are made with pretend names, because the files here are public. */
const PAGES = [
  ["Tap the days that work", "Your favorite day first, then your second and third. Then tap any others you can make, and send."],
  ["See who’s in", "Faces light up as people answer. Once you’ve answered, you can see which day is winning."],
  ["Vote on what we do", "When the place isn’t picked yet, tap your top three, favorite first. The highest score wins."],
  ["Get the plan", "When it’s set, you’ll see the day, the place and what time to leave your house."],
  ["Mark your free days", "Tap Calendar anytime to mark the days you’re free, or to see when everyone else is."],
  ["Make it yours", "Tap Me to change your icon. You can replay this guide there, too."],
];
export const seenGuide = () => store.get("fam-guide") === "done";
/** A short tour you swipe through. The last page has the box for not seeing it again. */
export function Guide({ me, onDone }: { me: string; onDone: () => void }) {
  const [at, setAt] = useState(0), [never, setNever] = useState(true), box = useRef<HTMLDivElement>(null), look = lookNow(), end = PAGES.length - 1;
  const to = (n: number) => box.current?.scrollTo({ left: n * box.current.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <main className="guide" aria-label="How Fam Time works">
      <header><b>{at === 0 ? `Here’s how it works, ${me}` : "How it works"}</b>{at < end && <button type="button" onClick={() => to(end)}>Skip</button>}</header>
      <div className="slides" ref={box} onScroll={(e) => { const x = e.currentTarget; setAt(Math.max(0, Math.min(end, Math.round(x.scrollLeft / x.clientWidth)))); }}>
        {PAGES.map(([t, text], i) => <section key={t} inert={i !== at} aria-label={`Page ${i + 1} of ${PAGES.length}`}><div className="shot">{i === 0 ? <First /> : <img src={`guide/${look}-${i + 1}.webp`} alt="" width="786" height="1040" draggable={false} />}</div><h1>{t}</h1><p>{text}</p></section>)}
      </div>
      <footer>
        {at === end && <label className="pick"><input type="checkbox" checked={never} onChange={(e) => setNever(e.currentTarget.checked)} /><span>Don’t show this next time</span></label>}
        <div className="dots" aria-hidden="true">{PAGES.map(([t], i) => <i key={t} className={i === at ? "on" : ""} />)}</div>
        <div className="steps">{at > 0 && <button type="button" className="btn" onClick={() => to(at - 1)}>Back</button>}
          <button type="button" className="btn primary" onClick={() => { if (at < end) return to(at + 1); store.set("fam-guide", never ? "done" : ""); onDone(); }}>{at < end ? "Next" : "Let’s go"}</button></div>
      </footer>
    </main>
  );
}
