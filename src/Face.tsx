import { useState } from "react";
import { PINS, everyone, faceOf, fullOf, kids, lookNow, pinOf, wear, wearer, wearing } from "./data";
import type { Special } from "./data";
import { HEADS, type Look } from "./Heads";
import { type Acc, BEARDS, BRUSH, EARRINGS, EYEWEAR, HATS, type Side, brush, earOf, earrings, eyewear, hat, oneEar } from "./Wear";

// Eight animal faces, in the same order as the people list. Names stay out of this public file.
const K = "#15182b", W = "#fff", eyes = (y: number, gap = 9, c = K) => <g fill={c}><circle cx={32 - gap} cy={y} r="3.200" /><circle cx={32 + gap} cy={y} r="3.200" /><g fill={W}><circle cx={33 - gap} cy={y - 1} r="1" /><circle cx={33 + gap} cy={y - 1} r="1" /></g></g>;
const smile = (y: number, c = K) => <path d={`M27 ${y} q2.500 3.500 5 0 q2.500 3.500 5 0`} fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" />;
const blush = (y: number, x = 16) => <g fill="#ff8f8f" opacity=".75"><circle cx={32 - x} cy={y} r="3.500" /><circle cx={32 + x} cy={y} r="3.500" /></g>;
const FACES = [
  /* lion */ <><rect width="64" height="64" fill="#2546e8" /><g fill="#f2482b">{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={32 + 19 * Math.cos((i * Math.PI) / 6)} cy={34 + 19 * Math.sin((i * Math.PI) / 6)} r="7.500" />)}</g><circle cx="32" cy="34" r="18.500" fill="#ffb71b" />{eyes(31)}{blush(38, 13)}<path d="M28.500 37h7l-3.500 4z" fill={K} />{smile(41.500)}</>,
  /* fox */ <><rect width="64" height="64" fill="#ffb9cf" /><path d="M11 12 27 22 13 34zM53 12 37 22 51 34z" fill="#f2482b" /><path d="M15 17 23 22 16 28zM49 17 41 22 48 28z" fill={K} /><path d="M10 31C14 18 50 18 54 31 52 45 40 55 32 55 24 55 12 45 10 31z" fill="#f2482b" /><path d="M10 32c9-1 18 6 22 14 4-8 13-15 22-14-2 13-14 23-22 23S12 45 10 32z" fill={W} />{eyes(32, 10)}<ellipse cx="32" cy="46" rx="3.800" ry="3" fill={K} /></>,
  /* bear */ <><rect width="64" height="64" fill="#a9d3f5" /><g fill="#8a5433"><circle cx="15" cy="19" r="8" /><circle cx="49" cy="19" r="8" /><circle cx="32" cy="35" r="21" /></g><g fill="#e8bd8d"><circle cx="15" cy="19" r="4" /><circle cx="49" cy="19" r="4" /><ellipse cx="32" cy="43" rx="10" ry="8.500" /></g>{eyes(31, 10)}<ellipse cx="32" cy="40" rx="3.800" ry="2.800" fill={K} />{smile(44)}</>,
  /* bunny */ <><rect width="64" height="64" fill="#0c6b57" /><g fill={W}><ellipse cx="22" cy="17" rx="6.500" ry="15" transform="rotate(-8 22 17)" /><ellipse cx="42" cy="17" rx="6.500" ry="15" transform="rotate(8 42 17)" /><circle cx="32" cy="40" r="18" /></g><g fill="#ffb9cf"><ellipse cx="22" cy="18" rx="3" ry="10" transform="rotate(-8 22 18)" /><ellipse cx="42" cy="18" rx="3" ry="10" transform="rotate(8 42 18)" /></g>{eyes(37)}{blush(44, 13)}<path d="M29.500 42h5L32 45z" fill="#f2482b" />{smile(46)}</>,
  /* owl */ <><rect width="64" height="64" fill="#ffb71b" /><path d="M12 12 25 19h14l13-7v26a20 20 0 0 1-40 0z" fill="#5b3fa8" /><path d="M20 47q4-5 8 0 4-5 8 0 4-5 8 0-3 9-12 9t-12-9z" fill="#c9b8f2" /><circle cx="23" cy="31" r="9.500" fill={W} /><circle cx="41" cy="31" r="9.500" fill={W} /><g fill={K}><circle cx="24" cy="31" r="5" /><circle cx="40" cy="31" r="5" /></g><g fill={W}><circle cx="25.500" cy="29" r="1.700" /><circle cx="41.500" cy="29" r="1.700" /></g><path d="M28.500 37h7L32 43z" fill="#f2482b" /></>,
  /* penguin */ <><rect width="64" height="64" fill="#f2482b" /><path d="M11 38C11 18 21 9 32 9s21 9 21 29-10 21-21 21-21-1-21-21z" fill={K} /><path d="M32 27c-3-7-15-6-15 6 0 6 2 9 2 13 0 8 6 11 13 11s13-3 13-11c0-4 2-7 2-13 0-12-12-13-15-6z" fill={W} />{eyes(33, 7.500)}{blush(40, 11)}<path d="M26 38q6-4 12 0-6 7-12 0z" fill="#ffb71b" /></>,
  /* panda */ <><rect width="64" height="64" fill="#2f9e86" /><g fill={K}><circle cx="15" cy="18" r="8" /><circle cx="49" cy="18" r="8" /></g><circle cx="32" cy="35" r="21" fill={W} /><g fill={K}><ellipse cx="22.500" cy="33" rx="6" ry="7.500" transform="rotate(25 22.500 33)" /><ellipse cx="41.500" cy="33" rx="6" ry="7.500" transform="rotate(-25 41.500 33)" /></g>{eyes(32.500, 9, "#fff")}<g fill={K}><circle cx="23.500" cy="32.500" r="1.700" /><circle cx="40.500" cy="32.500" r="1.700" /><ellipse cx="32" cy="41" rx="3.500" ry="2.500" /></g>{smile(44.500)}</>,
  /* cat */ <><rect width="64" height="64" fill="#c9b8f2" /><path d="M12 9 28 20 13 34zM52 9 36 20 51 34z" fill={K} /><path d="M16 16 24 21 16.500 28zM48 16 40 21 47.500 28z" fill="#ffb9cf" /><ellipse cx="32" cy="36" rx="21" ry="18.500" fill={K} /><g fill="#ffe08a"><ellipse cx="22.500" cy="34" rx="5" ry="5.500" /><ellipse cx="41.500" cy="34" rx="5" ry="5.500" /></g><g fill={K}><ellipse cx="22.500" cy="34" rx="2" ry="4.500" /><ellipse cx="41.500" cy="34" rx="2" ry="4.500" /></g><path d="M29.500 40h5L32 43z" fill="#ffb9cf" />{smile(44, "#fff")}<path d="M5 37l9 2M5 44l9-1M59 37l-9 2M59 44l-9-1" stroke={W} strokeWidth="1.600" strokeLinecap="round" /></>,
];
const ANIMALS = ["Lion", "Fox", "Bear", "Bunny", "Owl", "Penguin", "Panda", "Cat"];
// Animals dress up too: a little hat for Christmas and a scarf for winter.
const DRESS: Record<Look, preact.ComponentChildren> = {
  base: null,
  christmas: <g transform="translate(9.500 2) scale(.44) rotate(-5 50 30)"><path d="M27 30Q31 7 53 7 75 8 82 27 74 20 67 21 72 25 73 30Z" fill="#d92f1f" stroke="#fff" strokeWidth="3" /><rect x="22" y="26" width="56" height="13" rx="6" fill="#fff" /><circle cx="83" cy="30" r="8" fill="#fff" /></g>,
  winter: <g><path d="M8 52Q32 64 56 52L58 61Q32 73 6 61Z" fill="#d92f1f" /><path d="M14 55l-2 9M24 58l-1 8M40 58l1 8M50 55l2 9" stroke="#fff" strokeWidth="2.500" /></g>,
};
// Where things go on each animal: eyes (height, size), earrings (how far out, height), mouth height and whisker color.
const FIT: [number, number, number, number, number, string?][] = [[31, .9, 17, 46, 40], [32, 1, 19, 40, 49], [31, 1, 20, 29, 43], [37, .9, 17, 46, 45], [31, .95, 20, 38, 42], [33, .78, 20, 42, 42], [32.500, .92, 20, 29, 43.500], [34, .95, 20, 42, 43.500, "#a9a9bd"]];
const Animal = (i: number) => (l: Look, a: Acc) => { const [ey, es, ex, ry, my, c] = FIT[i], own = hat(a.hat); return <>{FACES[i]}{brush(a.beard, my, c)}<g transform={`translate(32 ${ey}) scale(${es}) translate(-50 -52.500)`}>{eyewear(a.eyes)}</g>{earrings(a.ears, ex, ry, .72, 32, i === 4 ? "#c47a00" : undefined)}{own ? <g transform="translate(9.500 2) scale(.45)">{own}</g> : DRESS[l]}</>; };
const NONE = { eyes: "A", ears: "A", beard: "A" };
/** Every icon there is. The person who manages Fam Time decides which ones are on the list. */
export const ICONS: { id: string; name: string; box: number; own: Omit<Acc, "hat">; draw: (l: Look, a: Acc) => preact.ComponentChildren }[] = [
  ...HEADS.map((h) => ({ ...h, box: 100 })),
  ...FACES.map((_, i) => ({ id: `a${i + 1}`, name: ANIMALS[i], box: 64, own: NONE, draw: Animal(i) })),
];
export function Icon({ id, big, look }: { id: string; big?: boolean; look?: Look }) {
  const w = wearing(id), x = ICONS.find((y) => y.id === w.base);
  return x ? <svg className={big ? "face big" : "face"} viewBox={`0 0 ${x.box} ${x.box}`} aria-hidden="true">{x.draw(look ?? (w.pin ? PINS[w.pin as "b"] : lookNow()), w)}</svg> : null;
}
export const Face = ({ who, big }: { who: string; big?: boolean }) => (everyone().includes(who) || kids().includes(who) ? <Icon id={fullOf(who)} big={big} /> : null);
export const Faces = ({ l }: { l: string[] }) => (l.length ? <span className="faces">{l.map((p) => <Face key={p} who={p} />)}</span> : null);
const PIN_NAMES = [["", "Match the season"], ["b", "Everyday"], ["c", "Christmas"], ["w", "Winter"]] as const;
/** Choose a look, then an icon. "Match the season" changes hats by itself. */
export function IconGrid({ ids, who, off, onPick }: { ids: string[]; who: string; off?: (id: string) => string; onPick: (id: string) => void }) {
  const [pin, setPin] = useState<"" | keyof typeof PINS>(pinOf(who)), look = pin ? PINS[pin] : undefined, was = wearing(fullOf(who)), dressed = wear({ ...was, pin, hat: pin ? "0" : was.hat });
  return (
    <><div className="chips" role="radiogroup" aria-label="Look">{PIN_NAMES.map(([v, name]) => <button key={v} type="button" role="radio" aria-checked={pin === v} aria-pressed={pin === v} onClick={() => setPin(v)}>{name}</button>)}</div>
      <p className="hint">{pin ? "This look stays on all year. Tap an icon to save it." : "Santa hats in December, winter gear in January and February, everyday after that. Tap an icon to save it."}</p>
      <div className="icons">{ICONS.filter((x) => ids.includes(x.id)).map((x) => { const why = off?.(x.id) ?? ""; return <button key={x.id} type="button" aria-pressed={faceOf(who) === x.id && pinOf(who) === pin} disabled={!!why} aria-label={x.name + (why ? `, ${why}` : "")} onClick={() => onPick(faceOf(who) === x.id ? dressed : x.id + pin)}><Icon id={faceOf(who) === x.id ? dressed : wearer(x.id) ? fullOf(wearer(x.id)) : x.id} look={look} /><small>{why || x.name}</small></button>; })}</div></>
  );
}
const TABS = [["hat", "Hats"], ["eyes", "Glasses and shades"], ["ears", "Earrings"], ["beard", "Facial hair"]] as const;
/** The closet: try things on, one kind at a time. Nothing is saved until they say so. */
export function Closet({ id, onTry }: { id: string; onTry: (id: string) => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("hat"), [picked, setPicked] = useState<Side | "">(""), w = wearing(id), animal = w.base[0] === "a", own = ICONS.find((x) => x.id === w.base)!.own;
  const ear = earOf(w.ears === "0" ? own.ears : w.ears), side = picked || (ear.kind === "A" ? "both" : ear.side);
  // The three gold drops are made for one ear, so they start there.
  const hang = (v: string, on: Side) => { const k = oneEar(v, on); return wear({ ...w, ears: k === own.ears ? "0" : k }); };
  const list: { name: string; to: string; on: boolean }[] = tab === "hat"
    ? [...[["b", "No hat"], ["", "Match the season"], ["c", "Christmas"], ["w", "Winter"]].map(([pin, name]) => ({ name, to: wear({ ...w, pin, hat: "0" }), on: w.hat === "0" && w.pin === pin })), ...HATS.map(([v, name]) => ({ name, to: wear({ ...w, pin: "", hat: v }), on: w.hat === v }))]
    : tab === "ears" ? EARRINGS.map(([v, name]) => ({ name, to: hang(v, v === "G" && !picked && ear.kind !== "G" ? "right" : side), on: ear.kind === v }))
    : (tab === "eyes" ? EYEWEAR : animal ? BRUSH : BEARDS).map(([v, name]) => ({ name, to: wear({ ...w, [tab]: v === own[tab] ? "0" : v }), on: (w[tab] === "0" ? own[tab] : w[tab]) === v }));
  return (
    <section className="closet"><div className="chips" role="group" aria-label="What to change">{TABS.map(([v, name]) => <button key={v} type="button" aria-pressed={tab === v} onClick={() => setTab(v)}>{name}</button>)}</div>
      {tab === "ears" && <div className="chips" role="group" aria-label="Which ear">{([["both", "Both ears"], ["left", "Left side"], ["right", "Right side"]] as const).map(([v, name]) => <button key={v} type="button" aria-pressed={side === v} onClick={() => { setPicked(v); if (ear.kind !== "A") onTry(hang(ear.kind, v)); }}>{name}</button>)}</div>}
      <div className="icons">{list.map((x) => <button key={x.name} type="button" aria-pressed={x.on} onClick={() => onTry(x.to)}><Icon id={x.to} /><small>{x.name}</small></button>)}</div></section>
  );
}
/** A cake for birthdays, a heart for anniversaries. */
export const Glyph = ({ kind }: { kind: Special["kind"] }) => <svg viewBox="0 0 24 24" aria-hidden="true">{kind === "birthday" ? <><path d="M12 2.500c1.800 2 2.300 3 2.300 4a2.300 2.300 0 0 1-4.600 0c0-1 .5-2 2.300-4Z" fill="var(--m)" /><path d="M11 9h2v3h5a2.500 2.500 0 0 1 2.500 2.500V16c-1.400 0-1.400 1.200-2.800 1.200S16.300 16 14.900 16s-1.500 1.200-2.900 1.200S10.500 16 9.100 16s-1.400 1.200-2.800 1.200S4.900 16 3.500 16v-1.500A2.500 2.500 0 0 1 6 12h5V9ZM3.500 18.500c1.400 0 1.400 1 2.800 1s1.400-1 2.800-1 1.500 1 2.900 1 1.500-1 2.900-1 1.400 1 2.800 1 1.400-1 2.800-1V22h-17v-3.500Z" fill="#fff" /></> : <path d="M12 20.500C5 15.500 3 12.300 3 9a4.700 4.700 0 0 1 9-2 4.700 4.700 0 0 1 9 2c0 3.300-2 6.500-9 11.500Z" fill="#fff" />}</svg>;
