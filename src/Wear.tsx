// Everything a face can put on. Drawn for the 100 x 100 heads, and scaled to fit the animals.
import type { ComponentChildren } from "preact";
/** One letter for each: "0" is what the face comes with, "A" is nothing at all. */
export type Acc = { hat: string; eyes: string; ears: string; beard: string };
export const HATS: [string, string][] = [["B", "Ball cap"], ["C", "Beanie"], ["D", "Bucket hat"], ["E", "Fedora"], ["F", "Cowboy hat"], ["G", "Beret"], ["H", "Headband"], ["I", "Bow"], ["J", "Crown"], ["K", "Party hat"]];
export const EYEWEAR: [string, string][] = [["A", "None"], ["B", "Round red"], ["C", "Cat-eye"], ["D", "Square"], ["E", "Gold wire"], ["F", "Shades"], ["G", "Aviators"], ["H", "Heart shades"]];
export const EARRINGS: [string, string][] = [["A", "None"], ["B", "Silver hoops"], ["C", "Gold hoops"], ["D", "Diamond studs"], ["E", "Gold studs"], ["F", "Pearl drops"], ["G", "Triple gold drops"]];
/** Earrings can go on one side. B to G are both ears, H to M just the left of the picture, N to S just the right. */
export type Side = "both" | "left" | "right";
const SIDES: Side[] = ["both", "left", "right"];
export const oneEar = (k: string, side: Side) => (k < "B" ? k : String.fromCharCode(k.charCodeAt(0) + 6 * SIDES.indexOf(side)));
export const earOf = (k: string): { kind: string; side: Side } => { const n = k < "B" ? 0 : Math.floor((k.charCodeAt(0) - 66) / 6); return { kind: k < "B" ? k : String.fromCharCode(k.charCodeAt(0) - 6 * n), side: SIDES[n] ?? "both" }; };
export const BEARDS: [string, string][] = [["A", "None"], ["B", "Stubble"], ["C", "Short beard"], ["H", "Full beard"], ["G", "Long beard"], ["D", "Goatee"], ["I", "Chin patch"], ["E", "Mustache"], ["F", "Chin strap"]];
export const BRUSH: [string, string][] = [["A", "None"], ["E", "Mustache"], ["D", "Goatee"], ["G", "Long beard"]];
const K = "#15182b", W = "#fff", GOLD = "#ffb71b", FRAME = "#22202b";
export const s = (d: string, c: string, w = 2) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

const FULL = "M27.500 52V60Q30 84 50 84T72.500 60V52Q69 56 68 62 64 63 58 62.500 54 60 50 61.500 46 60 42 62.500 36 63 32 62 31 56 27.500 52Z";
const CUTS: Record<string, string> = {
  B: FULL, H: FULL,
  C: "M27.500 55V60Q30 84 50 84T72.500 60V55Q71 64 66.500 70.500 63.500 64.500 58 63 54 61 50 62.500 46 61 42 63 36.500 64.500 33.500 70.500 29 64 27.500 55Z",
  D: "M37.500 67Q41 60 50 62 59 60 62.500 67L61.500 76Q59 85 50 85T38.500 76Z",
  E: "M35.500 67.500Q41 58.500 50 62 59 58.500 64.500 67.500 57 66.500 50 67.500 43 66.500 35.500 67.500Z",
  F: "M27.500 53V60Q30 84.500 50 84.500T72.500 60V53Q71 62 68 67.500 62 79.500 50 79.500T32 67.500Q29 62 27.500 53Z",
  G: "M27.500 52V60Q28 77 35 88 42 98 50 98T65 88Q72 77 72.500 60V52Q69 56 68 62 64 63 58 62.500 54 60 50 61.500 46 60 42 62.500 36 63 32 62 31 56 27.500 52Z",
  I: "M39 64.500Q45 59.500 50 62 55 59.500 61 64.500 55 63.500 50 65 45 63.500 39 64.500ZM43 79Q50 76 57 79 55 85 50 85T43 79Z",
};
export const beard = (k: string, c: string) => (CUTS[k] ? <path d={CUTS[k]} fill={c} opacity={k === "B" ? 0.34 : 1} /> : null);

/** These hide the eyes behind them. */
export const dark = (k: string) => "FGH".includes(k);
const HEART = "M0 7Q-9 0-8-5-6-9 0-4 6-9 8-5 9 0 0 7Z";
const lenses: Record<string, ComponentChildren> = {
  B: <><g fill="rgb(255 255 255 / .22)" stroke="#a81f3d" strokeWidth="3"><circle cx="40" cy="52" r="8.500" /><circle cx="60" cy="52" r="8.500" /></g>{s("M48.500 51Q50 49.500 51.500 51M31 50 28 49M69 50 72 49", "#a81f3d", 2.800)}</>,
  C: <><path d="M31 48.500Q32 47 36 47.500 43 47.500 48 50 48 58 41 58.500 33 58.500 31 48.500ZM69 48.500Q68 47 64 47.500 57 47.500 52 50 52 58 59 58.500 67 58.500 69 48.500Z" fill="rgb(255 255 255 / .06)" stroke={FRAME} strokeWidth="2" strokeLinejoin="round" />{s("M48 51.500Q50 50 52 51.500M31 48.500 28 47M69 48.500 72 47", FRAME, 2)}</>,
  D: <><g fill="rgb(255 255 255 / .16)" stroke={FRAME} strokeWidth="2.800"><rect x="31" y="46" width="17" height="13" rx="3" /><rect x="52" y="46" width="17" height="13" rx="3" /></g>{s("M48 51Q50 49.500 52 51M31 49.500 28 48.500M69 49.500 72 48.500", FRAME, 2.600)}</>,
  E: <><g fill="rgb(255 255 255 / .14)" stroke="#e0a11b" strokeWidth="2"><circle cx="40" cy="52.500" r="8.800" /><circle cx="60" cy="52.500" r="8.800" /></g>{s("M48.700 51.500Q50 50 51.300 51.500M31.200 51 28 50M68.800 51 72 50", "#e0a11b", 1.800)}</>,
  F: <><g fill="#1b1b24"><rect x="30" y="46" width="18" height="15" rx="7" /><rect x="52" y="46" width="18" height="15" rx="7" /></g>{s("M47 51Q50 49 53 51M30 50 27 49M70 50 73 49", "#1b1b24", 2.500)}{s("M35 51 39 49.500M57 51 61 49.500", "#8d8da6", 2.200)}</>,
  G: <><path d="M30 47.500H48.500Q48.500 61 39.500 61 31 61 30 47.500ZM70 47.500H51.500Q51.500 61 60.500 61 69 61 70 47.500Z" fill="#33423f" stroke="#e0a11b" strokeWidth="2" strokeLinejoin="round" />{s("M46 46.500H54M30 48 27 47.500M70 48 73 47.500", "#e0a11b", 1.800)}{s("M35 51 38 55M57 51 60 55", "#7d938d", 2)}</>,
  H: <><g fill="#e8315b" stroke="#a3173b" strokeWidth="1.500" strokeLinejoin="round"><path d={HEART} transform="translate(40 53) scale(1.200)" /><path d={HEART} transform="translate(60 53) scale(1.200)" /></g>{s("M49 50.500H51M31 50 27.500 49M69 50 72.500 49", "#a3173b", 2.200)}{s("M35 50 37 48.500M55 50 57 48.500", "#ffb9cf", 2)}</>,
};
export const eyewear = (k: string) => lenses[k] ?? null;

/** One earring, hung at the bottom of an ear. */
const ring = (k: string, gold: string) => k === "B" ? <circle cx="0" cy="0" r="4" fill="none" stroke="#e8ecf2" strokeWidth="2.400" /> : k === "C" ? <circle cx="0" cy="1" r="6" fill="none" stroke={gold} strokeWidth="2.600" />
  : k === "D" ? <><circle cy="-3.500" r="3.200" fill="#dff3ff" stroke="#9fb9cc" strokeWidth="1" /><circle cx="-1" cy="-4.500" r="1" fill={W} /></> : k === "E" ? <circle cy="-3.500" r="3" fill={gold} stroke="#a86f00" strokeWidth=".8" />
  : k === "F" ? <>{s("M0-4V2", gold, 1.800)}<circle cy="5" r="4" fill="#fdf6ea" stroke="#cbbfa9" strokeWidth="1" /><circle cx="-1.200" cy="3.800" r="1.200" fill={W} /></>
  : k === "G" ? <>{[[5.500, -7], [.8, -4.500], [-3.900, -2.500]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><circle cy="0" r="1.900" fill="none" stroke="#8a6200" strokeWidth="2.200" /><circle cy="0" r="1.900" fill="none" stroke={gold} strokeWidth="1.200" /><path d="M-.9 2.500H.9L2.200 13Q2.200 15.500 0 15.500T-2.200 13Z" fill={gold} stroke="#8a6200" strokeWidth=".8" strokeLinejoin="round" />{s("M-.3 6V11.500", "#fff3c4", .9)}</g>)}</> : null;
export const earrings = (k: string, x = 24.500, y = 66, size = 1, mid = 50, gold = GOLD) => {
  const { kind, side } = earOf(k), out = mid === 50 ? 50 - x : x;
  return <>{([["left", -1], ["right", 1]] as const).filter(([v]) => side === "both" || side === v).map(([v, d]) => <g key={v} transform={`translate(${mid + d * out} ${y}) scale(${kind === "G" ? d * size : size} ${size})`}>{ring(kind, gold)}</g>)}</>;
};

/** Hats sit with their brim near y = 32. The headband and the bow leave the hair alone. */
export const covers = (k: string) => !"HI".includes(k);
const hats: Record<string, ComponentChildren> = {
  B: <><path d="M25 33Q24 9 50 9T75 33Z" fill="#d23a2c" />{s("M50 10V25M37 13Q33 20 32 29M63 13Q67 20 68 29", "#96211a", 1.800)}<circle cx="50" cy="9.500" r="2.800" fill="#96211a" /><path d="M21 36Q24 26 50 25.500T79 36Q80 40.500 74 39 62 34.500 50 34.500T26 39Q20 40.500 21 36Z" fill="#96211a" /></>,
  C: <><path d="M25 33Q25 10 50 10T75 33Z" fill="#8a63d8" />{s("M37 14Q33 20 33 27M50 10V27M63 14Q67 20 67 27", "#6640b0", 1.800)}<rect x="22" y="26" width="56" height="12" rx="5" fill="#6640b0" />{s("M31 29.500v5M40.500 29.500v5M50 29.500v5M59.500 29.500v5M69 29.500v5", "rgb(255 255 255 / .28)", 1.800)}</>,
  D: <><path d="M32 13Q50 7 68 13L74 29H26Z" fill="#d9a441" /><path d="M26 27H74L85 39Q50 30 15 39Z" fill="#c08a2b" />{s("M27 28.500Q50 25 73 28.500", "#fff3d6", 1.800)}</>,
  E: <><path d="M30 30Q28 9 40 9 46 9 50 13 54 9 60 9 72 9 70 30Z" fill="#5a5f6e" /><path d="M29.500 24H70.500V31H29.500Z" fill="#23252f" /><path d="M12 30Q50 24 88 30 88 36 74 36 50 32 26 36 12 36 12 30Z" fill="#484c59" /></>,
  F: <><path d="M31 29Q30 7 41 8 47 9 50 13 53 9 59 8 70 7 69 29Z" fill="#a8693a" /><path d="M30.500 23.500H69.500V29.500H30.500Z" fill="#5f3517" /><path d="M8 20Q14 32 50 29 86 32 92 20 95 38 66 38H34Q5 38 8 20Z" fill="#8f5429" /></>,
  G: <><path d="M20 30Q15 11 45 10 80 9 80 26 79 34 66 33H32Q22 34 20 30Z" fill="#a23a70" />{s("M46 10 48 5", "#a23a70", 4)}{s("M29 33Q50 27 71 33", "#782650", 4)}</>,
  H: <>{s("M26.500 41Q50 26 73.500 41", "#e8518a", 8)}{s("M33 36.500Q50 28.500 67 36.500", "#ffb9cf", 1.800)}</>,
  I: <g transform="translate(66 26) rotate(14)"><path d="M0 0Q-9-13-19-10-22 0-19 10-9 13 0 0ZM0 0Q9-13 19-10 22 0 19 10 9 13 0 0Z" fill="#e8518a" />{s("M-5-1-14-4M-5 1-14 5M5-1 14-4M5 1 14 5", "#b52d63", 1.800)}<rect x="-4.500" y="-5.500" width="9" height="11" rx="4" fill="#b52d63" /></g>,
  J: <><path d="M27 34 23 12 37 22 50 6 63 22 77 12 73 34Q50 28 27 34Z" fill={GOLD} stroke="#d18f0a" strokeWidth="1.500" strokeLinejoin="round" /><g fill="#d92f1f"><circle cx="23" cy="11" r="3" /><circle cx="50" cy="6" r="3.500" /><circle cx="77" cy="11" r="3" /></g><g fill="#2546e8"><circle cx="38" cy="27" r="2.600" /><circle cx="62" cy="27" r="2.600" /></g><circle cx="50" cy="25" r="3" fill="#1d7a55" /></>,
  K: <><path d="M32 33 50 8 68 33Q50 27 32 33Z" fill="#2546e8" />{s("M44 17.500 56 17.500M38.500 25Q50 21 61.500 25", GOLD, 3)}<circle cx="50" cy="8" r="4.500" fill="#ffb9cf" />{s("M31 33Q50 27 69 33", "#ffb9cf", 4)}</>,
};
export const hat = (k: string) => hats[k] ?? null;

/** Whiskers for the animals, hung from the mouth. */
export const brush = (k: string, y: number, c = K) => k === "E" ? <path transform={`translate(32 ${y}) scale(.62) translate(-50 -64)`} d={CUTS.E} fill={c} /> : k === "D" ? <path transform={`translate(32 ${y + 4.500})`} d="M-4.500 0Q0 2.500 4.500 0 4 7 0 10 -4 7 -4.500 0Z" fill={c} /> : k === "G" ? <path transform={`translate(32 ${y + 3})`} d="M-14 -5Q-10 2 0 2 10 2 14 -5 14 11 0 17 -14 11 -14 -5Z" fill={c} /> : null;
