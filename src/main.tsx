import { render } from "preact";
import { AdminPage } from "./Admin";
import { FamilyPage } from "./Family";
import { seasonLook } from "./data";
import { MoreSheet } from "./More";
import { useSpot } from "./nav";
import { API, Status, dress, store } from "./shared";

function App() {
  const spot = useSpot();
  if (!API) return <main className="page"><h1>Almost ready</h1><p>Fam Time is still being set up. Check back soon.</p></main>;
  const q = new URLSearchParams(location.hash.slice(1));
  if (spot.tab === "manage") return <><Status /><div id="rest"><AdminPage s={spot.s} /></div><MoreSheet /></>;
  const code = q.has("admin") ? "" : q.get("k") ?? location.hash.slice(1);
  return <><Status /><div id="rest"><FamilyPage key={code} code={code} tab={spot.tab} at={spot.s} /></div><MoreSheet /></>;
}
// Dress up before the first paint, so the theme never flashes in.
const was = store.get("fam-theme");
dress(was === "base" || was === "christmas" || was === "winter" ? was : seasonLook());
document.getElementById("app")!.textContent = "";
render(<App />, document.getElementById("app")!);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
