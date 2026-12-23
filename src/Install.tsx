import { useEffect, useState } from "react";
import { Face } from "./Face";
import { say, standalone, store } from "./shared";

type Prompt = Event & { prompt: () => Promise<void>; userChoice?: Promise<{ outcome: string }> };
let saved: Prompt | null = null;
const heard = new Set<() => void>();
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); saved = e as Prompt; heard.forEach((f) => f()); });
window.addEventListener("appinstalled", () => { store.set("fam-welcome", "done"); say("ok", "Added. Look for Fam Time on your home screen."); heard.forEach((f) => f()); });

const ua = navigator.userAgent;
const ios = /iphone|ipad|ipod/i.test(ua), android = /android/i.test(ua), samsung = /samsungbrowser/i.test(ua);
/** Safari 26 tucks Share behind a three-dot button. */
const newSafari = Number(/version\/(\d+)/i.exec(ua)?.[1] ?? 0) >= 26;
const otherBrowser = /crios|fxios|edgios/i.test(ua), insideApp = ios && !otherBrowser && !/version\/\d+.*safari/i.test(ua);
export const canInstall = () => (ios || android) && !standalone();

const I = {
  dots: <svg viewBox="0 0 32 32"><g fill="currentColor"><circle cx="7" cy="16" r="3" /><circle cx="16" cy="16" r="3" /><circle cx="25" cy="16" r="3" /></g></svg>,
  tall: <svg viewBox="0 0 32 32"><g fill="currentColor"><circle cx="16" cy="7" r="3" /><circle cx="16" cy="16" r="3" /><circle cx="16" cy="25" r="3" /></g></svg>,
  lines: <svg viewBox="0 0 32 32"><path d="M5 9h22M5 16h22M5 23h22" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg>,
  share: <svg viewBox="0 0 32 32"><path d="M11 13H7v15h18V13h-4M16 20V4M10.500 9 16 3.500 21.500 9" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" /></svg>,
  plus: <svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="6" fill="none" stroke="currentColor" stroke-width="2.600" /><path d="M16 11v10M11 16h10" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" /></svg>,
  ok: <svg viewBox="0 0 32 32"><path d="M6 17l7 7L26 9" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" /></svg>,
};
const Step = ({ icon, children }: { icon: preact.ComponentChildren; children: preact.ComponentChildren }) => <li><span className="ic" aria-hidden="true">{icon}</span><span>{children}</span></li>;

/** The few taps for whichever phone this is. On most Android phones it's one button. */
export function InstallSteps() {
  const [, again] = useState(0);
  useEffect(() => { const f = () => again((n) => n + 1); heard.add(f); return () => { heard.delete(f); }; }, []);
  if (android && saved) return <button type="button" className="btn primary big" onClick={() => { const p = saved; saved = null; void p?.prompt(); void p?.userChoice?.then((c) => { if (c.outcome === "accepted") say("work", "Adding it to your phone…"); else { saved = p; } again((n) => n + 1); }); }}>Add Fam Time to my phone</button>;
  if (insideApp) return <ol className="how"><Step icon={I.dots}>Open this page in <b>Safari</b> first. Look for the menu or compass button on this screen.</Step></ol>;
  if (ios) return (
    <ol className="how">
      {newSafari && !otherBrowser && <Step icon={I.dots}>Tap the <b>three dots</b> next to the web address. <small>Already see the Share button? Skip this one.</small></Step>}
      <Step icon={I.share}>Tap <b>Share</b>{otherBrowser ? " in the address bar" : newSafari ? "" : " at the bottom of the screen"}.</Step>
      <Step icon={I.plus}>Scroll down and tap <b>Add to Home Screen</b>.</Step>
      <Step icon={I.ok}>Tap <b>Add</b> in the top corner. That’s it!</Step>
    </ol>
  );
  return samsung ? (
    <ol className="how"><Step icon={I.lines}>Tap the <b>menu</b> at the bottom right.</Step><Step icon={I.plus}>Tap <b>Add page to</b>, then <b>Home screen</b>.</Step><Step icon={I.ok}>Tap <b>Add</b>. That’s it!</Step></ol>
  ) : (
    <ol className="how"><Step icon={I.tall}>Tap the <b>three dots</b> at the top right.</Step><Step icon={I.plus}>Tap <b>Add to Home screen</b>.</Step><Step icon={I.ok}>Tap <b>Install</b>. That’s it!</Step></ol>
  );
}
/** The first thing someone sees when they open their link. */
export function Welcome({ me, onDone }: { me: string; onDone: () => void }) {
  return (
    <main className="page narrow welcome">
      <Face who={me} big /><h1>Hi, {me}!</h1>
      <p>This link is just for you, so Fam Time always knows who you are. No password needed.</p>
      <section className="panel"><h2>Put it on your phone</h2><InstallSteps /></section>
      <p className="hint">{ios ? "Then open Fam Time from your home screen, like any other app." : "Then open it like any other app."}</p>
      <button className="btn" onClick={() => { store.set("fam-welcome", "done"); onDone(); }}>Skip for now</button>
    </main>
  );
}
export const Install = () => (canInstall() ? <details><summary>Put this on your home screen</summary><InstallSteps /></details> : null);
