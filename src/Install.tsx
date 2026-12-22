import { useEffect, useState } from "react";

type Prompt = Event & { prompt: () => Promise<void> };
let saved: Prompt | null = null;
const heard = new Set<() => void>();
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); saved = e as Prompt; heard.forEach((f) => f()); });

/** Home screen instructions for whichever phone this is. Hidden once it's installed. */
export function Install() {
  const [, again] = useState(0);
  useEffect(() => { const f = () => again((n) => n + 1); heard.add(f); return () => { heard.delete(f); }; }, []);
  const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (standalone) return null;
  const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua);
  if (!ios && !/android/i.test(ua)) return null;
  return (
    <details><summary>Put this on your home screen</summary>
      {ios ? <p>Tap the Share button in Safari, then “Add to Home Screen.”</p>
        : saved ? <button className="btn" onClick={() => { void saved?.prompt(); saved = null; again((n) => n + 1); }}>Install Fam Time</button>
          : <p>Open your browser’s menu, then tap “Add to Home screen” or “Install app.”</p>}
    </details>
  );
}
