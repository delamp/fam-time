import { render } from "preact";
import { wearing } from "./data";
import { Icon } from "./Face";
import { useEffect, useState } from "react";
import { Hero } from "./Ui";
import { say, standalone, store } from "./shared";

type Prompt = Event & { prompt: () => Promise<void>; userChoice?: Promise<{ outcome: string }> };
let saved: Prompt | null = null;
const heard = new Set<() => void>();
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); saved = e as Prompt; heard.forEach((f) => f()); });
window.addEventListener("appinstalled", () => { store.set("fam-added", "yes"); say("ok", "Added. Look for Fam Time on your home screen."); heard.forEach((f) => f()); });

const ua = navigator.userAgent;
const ios = /iphone|ipad|ipod/i.test(ua), android = /android/i.test(ua), samsung = /samsungbrowser/i.test(ua);
/** A picture of an icon with everything on it, for the home screen. There are far too many mixes to keep one of each. */
const snap = (id: string) => new Promise<string>((done) => {
  const box = document.createElement("div"), img = new Image(), c = document.createElement("canvas");
  render(<Icon id={id} look="base" />, box);
  const svg = box.querySelector("svg")!; svg.setAttribute("width", "360"); svg.setAttribute("height", "360"); c.width = c.height = 180;
  img.onload = () => { try { c.getContext("2d")!.drawImage(img, 0, 0, 180, 180); done(c.toDataURL("image/png")); } catch { done(""); } };
  img.onerror = () => done("");
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
});
/** Makes the home screen icon this person's face. An empty id means we don't know who it is, so it gets the plain one. */
export async function wearIcon(full: string, code = "") {
  const w = wearing(full), shaved = w.base === "h1" && w.hat + w.eyes + w.ears === "000" && /[A-G]/.test(w.beard), id = w.base + (shaved ? w.beard : "");
  if (!ios) {
    const href = id ? `faces/${id}.webmanifest` : "manifest.webmanifest", old = document.querySelector<HTMLLinkElement>("link[rel=manifest]");
    if (old?.getAttribute("href") === href || (old && !id)) return;
    old?.remove();
    document.head.append(Object.assign(document.createElement("link"), { rel: "manifest", href }));
    return;
  }
  if (!id || standalone()) return;
  store.set("fam-face", id);
  const pic = !shaved && w.hat + w.eyes + w.ears + w.beard !== "0000" ? await snap(full) : "";
  store.set("fam-pic", pic);
  document.querySelector<HTMLLinkElement>("link[rel=apple-touch-icon]")!.href = pic || `faces/${id}-192.png`;
  const at = new URLSearchParams(location.search).get("i");
  if (at === id) return;
  const to = `?k=${code}&i=${id}#${code}`;
  // Safari picks the icon up while the page loads, so the first time, load once more with it in place.
  if (!at && store.get("fam-face") === id) location.replace(to); else history.replaceState(history.state, "", to);
}
/** Safari 26 tucks Share behind a three-dot button. */
const newSafari = Number(/version\/(\d+)/i.exec(ua)?.[1] ?? 0) >= 26;
const otherBrowser = /crios|fxios|edgios/i.test(ua), insideApp = ios && !otherBrowser && !/version\/\d+.*safari/i.test(ua);
export const canInstall = () => (ios || android) && !standalone();
/** Still in the browser, and they haven't told us it's on their phone already. Putting it off never counts as done. */
export const notAdded = () => canInstall() && store.get("fam-added") !== "yes";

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
  if (android && saved) return <button type="button" className="btn primary big" onClick={() => { const p = saved; saved = null; again((n) => n + 1); void p?.prompt().catch(() => {}); void p?.userChoice?.then((c) => { if (c.outcome === "accepted") say("work", "Adding it to your phone…"); }); }}>Add Fam Time to my phone</button>;
  if (insideApp) return <ol className="how"><Step icon={I.dots}>Open this page in <b>Safari</b> first. Look for the menu or compass button on this screen.</Step></ol>;
  if (ios) return (
    <ol className="how">
      <Step icon={I.share}>Tap <b>Share</b>{otherBrowser ? " in the address bar" : " at the bottom of the screen"}. {newSafari && !otherBrowser && <small>Don’t see it? Tap the three dots next to the web address, then Share.</small>}</Step>
      <Step icon={I.plus}>Scroll down and tap <b>Add to Home Screen</b>. {newSafari && <small>Not on the list? Tap View More.</small>}</Step>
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
  const added = () => { store.set("fam-added", "yes"); onDone(); };
  return (
    <><Hero title={`Hi, ${me}!`} face={me} sub="This link is just for you, so Fam Time always knows it’s you. No password needed." />
      <main className="page"><section className="panel"><h2>Put it on your phone</h2><InstallSteps /><p className="hint">{ios ? "Then open Fam Time from your home screen, like any other app." : "Then open it like any other app."}</p></section>
        <div className="later"><button type="button" className="inline" onClick={onDone}>Not now, remind me next time</button><button type="button" className="inline" onClick={added}>I already added it</button></div></main></>
  );
}
/** Stays at the top of Home until it's on their phone. */
export const Nudge = ({ onOpen }: { onOpen: () => void }) => <button type="button" className="nudge" onClick={onOpen}><b>Put Fam Time on your phone</b><span>Show me how</span></button>;
export const Install = () => (canInstall() ? <section className="panel"><h2>Put it on your phone</h2><InstallSteps /></section> : null);
