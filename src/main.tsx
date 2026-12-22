import { render } from "preact";
import { useEffect, useState } from "react";
import { AdminPage } from "./Admin";
import { VotePage } from "./Vote";
import { API, Status } from "./shared";

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => { const f = () => { setHash(location.hash); scrollTo(0, 0); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  if (!API) return <main className="page narrow"><h1>Almost ready</h1><p>Fam Time is still being set up. Check back soon.</p></main>;
  const q = new URLSearchParams(hash.slice(1));
  if (q.has("admin") || q.has("setup")) return <><Status /><AdminPage key={q.has("setup") ? hash : "admin"} /></>;
  const code = q.get("k") ?? hash.slice(1);
  return <><Status /><VotePage key={code} code={code} /></>;
}
render(<App />, document.getElementById("app")!);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
