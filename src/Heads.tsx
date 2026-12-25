// Cartoon heads with a base look, plus a hat for each season. Drawn on a 100 x 100 square.
import type { ComponentChildren } from "preact";
export type Look = "base" | "christmas" | "winter";
const K = "#15182b", W = "#fff", RED = "#d92f1f", GREEN = "#1d7a55", GOLD = "#ffb71b";
const FACE = "M28 46Q28 30 50 30T72 46V58Q70 82 50 82T28 58Z";
const BEARD = "M27.500 52V60Q30 84 50 84T72.500 60V52Q69 56 68 62 64 63 58 62.500 54 60 50 61.500 46 60 42 62.500 36 63 32 62 31 56 27.500 52Z";
/** Facial hair to pick from. The full beard is the one the face comes with, so it has no letter. */
export const BEARDS: [string, string][] = [["", "Full beard"], ["B", "Stubble"], ["C", "Short beard"], ["D", "Goatee"], ["E", "Mustache"], ["F", "Chin strap"], ["G", "Long beard"], ["A", "Clean shaven"]];
const CUTS: Record<string, string> = {
  C: "M27.500 55V60Q30 84 50 84T72.500 60V55Q71 64 66.500 70.500 63.500 64.500 58 63 54 61 50 62.500 46 61 42 63 36.500 64.500 33.500 70.500 29 64 27.500 55Z",
  D: "M37.500 67Q41 60 50 62 59 60 62.500 67L61.500 76Q59 85 50 85T38.500 76Z",
  E: "M35.500 67.500Q41 58.500 50 62 59 58.500 64.500 67.500 57 66.500 50 67.500 43 66.500 35.500 67.500Z",
  F: "M27.500 53V60Q30 84.500 50 84.500T72.500 60V53Q71 62 68 67.500 62 79.500 50 79.500T32 67.500Q29 62 27.500 53Z",
  G: "M27.500 52V60Q28 77 35 88 42 98 50 98T65 88Q72 77 72.500 60V52Q69 56 68 62 64 63 58 62.500 54 60 50 61.500 46 60 42 62.500 36 63 32 62 31 56 27.500 52Z",
};
const s = (d: string, c: string, w = 2) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

// ---- Hats. Each sits with its brim near y = 32.
const Santa = <><path d="M27 30Q31 7 53 7 75 8 82 27 74 20 67 21 72 25 73 30Z" fill={RED} /><path d="M67 21Q60 15 52 16" fill="none" stroke="#a51f12" strokeWidth="2" strokeLinecap="round" /><rect x="22" y="26" width="56" height="11" rx="5.500" fill={W} /><circle cx="83" cy="29" r="6.500" fill={W} /></>;
const Elf = <><path d="M27 31Q42 24 50 4 60 22 73 31Z" fill={GREEN} /><path d="M22 28H78L71 40 64 30 57 40 50 30 43 40 36 30 29 40Z" fill={RED} /><circle cx="50" cy="6" r="5" fill={GOLD} /></>;
const Antlers = <>{s("M37 27Q33 17 24 8M31 17 20 18M63 27Q67 17 76 8M69 17 80 18", "#7a4a26", 5)}{s("M27 37Q50 17 73 37", RED, 5)}<circle cx="37" cy="27" r="3.500" fill={GOLD} /><circle cx="63" cy="27" r="3.500" fill={GOLD} /></>;
const Holly = <>{s("M27 37Q50 19 73 37", RED, 6)}<g transform="translate(64 26)"><path d="M0 0Q-5-10-17-9-13-5-15 0-7 3 0 0ZM0 0Q3-11 14-13 12-7 16-3 8 3 0 0Z" fill={GREEN} /><g fill={RED}><circle r="4" cy="1" /><circle r="4" cx="6" cy="4" /><circle r="4" cx="-4" cy="6" /></g></g></>;
const beanie = (c: string, cuff: string, pom: string, stripe = "") => <><circle cx="50" cy="10" r="7" fill={pom} /><path d="M25 33Q25 11 50 11T75 33Z" fill={c} />{stripe && s("M31 21Q50 13 69 21", stripe, 4)}<rect x="22" y="27" width="56" height="11" rx="4.500" fill={cuff} />{s("M31 30v5M40.500 30v5M50 30v5M59.500 30v5M69 30v5", "rgb(21 24 43 / .22)", 1.800)}</>;
const muffs = (c: string, band: string) => <>{s("M24 50Q20 17 50 17T76 50", band, 4)}<circle cx="24" cy="54" r="9" fill={c} /><circle cx="76" cy="54" r="9" fill={c} /><g fill="rgb(255 255 255 / .35)"><circle cx="22" cy="51" r="3.500" /><circle cx="74" cy="51" r="3.500" /></g></>;
const Trapper = <><path d="M22 28h9v20q0 9-6 9t-6-9zM78 28h-9v20q0 9 6 9t6-9z" fill="#f1e3c8" /><path d="M24 32Q24 9 50 9T76 32Z" fill="#8b3a26" /><rect x="27" y="21" width="46" height="15" rx="7.500" fill="#f1e3c8" /></>;
const Beret = <><path d="M20 30Q15 11 45 10 80 9 80 26 79 34 66 33H32Q22 34 20 30Z" fill={RED} />{s("M46 10 48 5", RED, 4)}{s("M29 33Q50 27 71 33", "#a51f12", 4)}</>;
const Band = <>{s("M26.500 41Q50 26 73.500 41", "#2f9e86", 10)}<ellipse cx="50" cy="33.500" rx="6" ry="6.500" fill="#23806c" /></>;
const Cub = <><g fill="#8a5433"><circle cx="29" cy="16" r="8" /><circle cx="71" cy="16" r="8" /></g><g fill="#e8bd8d"><circle cx="29" cy="16" r="4" /><circle cx="71" cy="16" r="4" /></g>{beanie("#8a5433", "#e8bd8d", "#8a5433")}</>;

type Head = { id: string; name: string; bg: string; skin: string; shade: string; shirt: string; back?: (hat: boolean) => ComponentChildren; hair: (hat: boolean) => ComponentChildren; brow?: string; lip?: string; beard?: ComponentChildren; extra?: ComponentChildren; noEyes?: boolean; ears?: boolean; mouth?: ComponentChildren; cuts?: boolean; hats: Record<"christmas" | "winter", ComponentChildren>; down?: number };
const HAIR = "#1d1a1f", LOC = "#2b2222";
const locs = (xs: number[], y1: number, y2: number, c = LOC, w = 6) => <>{xs.map((x, i) => <g key={x}>{s(`M${x < 50 ? x + 3 : x - 3} ${y1}Q${x} ${(y1 + y2) / 2} ${x} ${y2 - (i % 2) * 5}`, c, w)}</g>)}</>;
const ALL: Head[] = [
  { id: "h1", name: "Big curls", bg: "#ffb71b", skin: "#8f5a3c", shade: "#74452c", shirt: "#23306b", ears: true, down: 5,
    back: (h) => <g fill={HAIR}>{(h ? [[21, 36, 10], [79, 36, 10], [24, 27, 10], [76, 27, 10]] : [[22, 34, 11], [78, 34, 11], [27, 21, 12], [73, 21, 12], [41, 13, 12], [59, 13, 12], [50, 24, 18]]).map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>,
    hair: () => <path d="M27 48Q25 27 50 27T73 48Q70 39 63 37 50 34 37 37 30 39 27 48Z" fill={HAIR} />,
    beard: <path d={BEARD} fill={HAIR} />, cuts: true, hats: { christmas: Santa, winter: muffs(RED, "#a51f12") } },
  { id: "h2", name: "Sunglasses", bg: "#ffb9cf", skin: "#9c6442", shade: "#7f4d30", shirt: "#7fa6d6", lip: "#7a2b3a", noEyes: true,
    back: () => <path d="M50 14Q79 13 81 46 81 66 90 78 92 92 78 96H22Q9 90 14 76 20 62 19 46 21 14 50 14Z" fill="#17151b" />,
    hair: () => <><path d="M26 58Q22 25 50 24T74 58Q73 44 66 37L62 46 58 36 50 45 45 37 36 45Q29 46 26 58Z" fill="#17151b" />{s("M33 24Q41 18 50 18", "#4a4656", 2.500)}</>,
    extra: <><g fill="#1b1b24"><rect x="30" y="46" width="18" height="15" rx="7" /><rect x="52" y="46" width="18" height="15" rx="7" /></g>{s("M47 51Q50 49 53 51M30 50 27 49M70 50 73 49", "#1b1b24", 2.500)}{s("M35 51 39 49.500M57 51 61 49.500", "#8d8da6", 2.200)}</>,
    hats: { christmas: Antlers, winter: beanie("#e8518a", "#ffd3e2", W) } },
  { id: "h3", name: "Golden highlights", bg: "#2f9e86", skin: "#b67a50", shade: "#96603b", shirt: W, lip: "#a4504a",
    back: () => <><path d="M52 17Q76 17 77 46 77 62 80 76L70 86H30Q12 88 16 74 23 62 23 46 24 17 52 17Z" fill="#4a3022" />{s("M26 54Q26 66 22 77M31 64Q31 74 29 83M74 58Q74 67 75 76", "#d5a154", 3)}</>,
    hair: () => <><path d="M27 60Q22 25 52 24 75 25 73 56 70 41 57 33 50 41 38 45 30 48 27 60Z" fill="#4a3022" />{s("M55 29Q39 33 30 47M50 26Q33 29 27 45", "#d5a154", 2.800)}</>,
    hats: { christmas: Santa, winter: Beret } },
  { id: "h4", name: "Locs and a beard", bg: "#a9d3f5", skin: "#c28a5e", shade: "#a26d45", shirt: "#39456b", ears: true,
    back: () => <>{locs([22, 27, 73, 78], 34, 84)}<path d="M26 50Q22 18 50 17T74 50Z" fill={LOC} /></>,
    hair: (h) => <><path d="M27 46Q26 26 50 25T73 46Q68 34 50 33 32 34 27 46Z" fill={LOC} />{!h && <g fill={LOC}>{[31, 38, 45, 52, 59, 66].map((x, i) => <circle key={x} cx={x + 1.500} cy={[25, 20, 17, 17, 20, 25][i]} r="5.500" />)}</g>}</>,
    beard: <path d={BEARD} fill="#33241f" />, hats: { christmas: Elf, winter: beanie("#2546e8", "#1a35b5", GOLD) } },
  { id: "h5", name: "Short and sharp", bg: "#2546e8", skin: "#7d4c35", shade: "#623824", shirt: W, ears: true,
    hair: () => <path d="M27 47Q24 20 50 20T73 47Q72 40 69 36 60 32 50 32T31 36Q28 40 27 47Z" fill="#221d1e" />,
    extra: <>{s("M36 64Q34 67 35 71M64 64Q66 67 65 71", "#623824", 1.800)}{s("M44 39Q50 37.500 56 39", "#623824", 1.500)}</>, hats: { christmas: Santa, winter: Trapper } },
  { id: "h6", name: "Round red glasses", bg: "#f2c9a0", skin: "#b57b52", shade: "#935e3a", shirt: "#20253f",
    back: () => <>{locs([18, 24, 30, 70, 76, 82], 32, 96, LOC, 7)}<path d="M23 52Q19 17 50 16T77 52Z" fill={LOC} /></>,
    hair: () => <><path d="M27 52Q24 25 50 24T73 52Q71 37 50 33 29 37 27 52Z" fill={LOC} />{s("M50 25Q35 27 29 42M50 25Q65 27 71 42M50 21Q50 28 50 31", "#4d3c38", 1.800)}</>,
    beard: <><path d="M39 64.500Q45 59.500 50 62 55 59.500 61 64.500 55 63.500 50 65 45 63.500 39 64.500Z" fill={LOC} /><path d="M43 79Q50 76 57 79 55 85 50 85T43 79Z" fill={LOC} /></>,
    extra: <><g fill="rgb(255 255 255 / .22)" stroke="#a81f3d" strokeWidth="3"><circle cx="40" cy="52" r="8.500" /><circle cx="60" cy="52" r="8.500" /></g>{s("M48.500 51Q50 49.500 51.500 51M31 50 28 49M69 50 72 49", "#a81f3d", 2.800)}</>,
    hats: { christmas: Antlers, winter: beanie("#f2482b", "#ffb71b", W, W) } },
  { id: "h7", name: "Silver hoops", bg: "#0c6b57", skin: "#bd855c", shade: "#9c6842", shirt: "#cfe0f5", lip: "#b5605a", ears: true,
    back: () => <path d="M24 56Q20 18 50 18T76 56Q75 62 71 64H29Q25 62 24 56Z" fill="#6a4a38" />,
    hair: () => <><path d="M26 54Q22 23 50 22T74 54Q73 42 62 35 54 32 44 35 31 41 26 54Z" fill="#6a4a38" />{s("M44 28Q33 33 29 44M50 26Q64 28 70 41", "#93705a", 2)}</>,
    extra: <><g fill="none" stroke="#e8ecf2" strokeWidth="2.400"><circle cx="25.500" cy="66" r="4" /><circle cx="74.500" cy="66" r="4" /></g>{s("M36 64Q34.500 67 35.500 70M64 64Q65.500 67 64.500 70", "#9c6842", 1.500)}</>,
    hats: { christmas: Holly, winter: muffs("#c9b8f2", "#8f78cf") } },
  { id: "h8", name: "Gold hoops", bg: "#c9b8f2", skin: "#d6a078", shade: "#b57f58", shirt: "#d92f1f", lip: "#c9142c", ears: true, down: 5,
    back: (h) => <g fill={HAIR}>{(h ? [[74, 37, 8], [78, 45, 6.5]] : [[37, 21, 9], [44, 13, 9.5], [55, 10, 9.5], [66, 14, 9.5], [74, 23, 9.5], [77, 33, 8.5], [79, 42, 6.5], [55, 21, 14], [66, 25, 11]]).map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>,
    hair: (h) => <><path d="M27.500 50Q26 33 36 30H46Q35 34 32 42 30 46 27.500 50Z" fill="#6b4a3c" /><path d="M33 35Q36 25 50 25 70 24 73.500 48 70 43 66 41 60 43 55 38 48 41 44 35 38 37 33 35Z" fill={HAIR} />{!h && s("M41 19Q46 14 51 17M55 14Q61 12 65 18M66 25Q71 24 73 30M48 26Q53 22 58 26M60 32Q65 31 68 36M73 38Q77 38 78 43", "#4d4048", 1.800)}{h && s("M70 38Q74 37 76 43", "#4d4048", 1.600)}</>,
    extra: <><path d="M31 48.500Q32 47 36 47.500 43 47.500 48 50 48 58 41 58.500 33 58.500 31 48.500ZM69 48.500Q68 47 64 47.500 57 47.500 52 50 52 58 59 58.500 67 58.500 69 48.500Z" fill="rgb(255 255 255 / .06)" stroke="#22202b" strokeWidth="2" strokeLinejoin="round" />{s("M48 51.500Q50 50 52 51.500M31 48.500 28 47M69 48.500 72 47", "#22202b", 2)}<g fill="none" stroke={GOLD} strokeWidth="2.600"><circle cx="25" cy="67" r="6" /><circle cx="75" cy="67" r="6" /></g>{s("M36 86.500q3.500 3.500 7 1.500 3.500 3.500 7 1.500 3.500 2.500 7-1.500 3.500 2 7-1.500", "#a51f12", 2.600)}{s("M27 92Q22 98 24 106M73 92Q78 98 76 106", "#a51f12", 2.200)}</>,
    hats: { christmas: Santa, winter: Band } },
  { id: "h9", name: "The little one", bg: "#ffe08a", skin: "#8c583b", shade: "#6f412a", shirt: "#b9bcc6", ears: true,
    hair: () => <path d="M27 45Q26 23 50 23T73 45Q70 36 62 34 50 32 38 34 30 36 27 45Z" fill="#3a2921" />,
    mouth: <><path d="M45 72Q47.500 69 50 70.300 52.500 69 55 72 53 75.500 50 75.500T45 72Z" fill="#b5605a" />{s("M45.500 72.200Q50 73.400 54.500 72.200", "#6b2430", 1.400)}</>, hats: { christmas: Elf, winter: Cub } },
];
const One = (h: Head) => (look: Look, cut = "") => {
  const beard = !h.cuts || !cut ? h.beard : cut === "A" ? null : <path d={CUTS[cut] ?? BEARD} fill={HAIR} opacity={cut === "B" ? 0.34 : 1} />;
  const hat = look === "base" ? null : h.hats[look], kid = h.id === "h9", covers = !!hat && hat !== Antlers && hat !== Holly && hat !== Band && !(look === "winter" && ["h1", "h7"].includes(h.id));
  const ey = kid ? 56 : 52.500, y = h.down && !covers ? h.down : 0;
  return <><rect width="100" height="100" fill={h.bg} /><g transform={`translate(0 ${3 + y})`}>
    {h.back?.(covers)}
    <path d="M41 74H59V86Q50 92 41 86Z" fill={h.shade} /><path d="M12 112Q14 88 40 84 50 92 60 84 86 88 88 112Z" fill={h.shirt} />
    {h.ears && <g fill={h.skin}><ellipse cx="26.500" cy="55" rx="4.500" ry="6.500" /><ellipse cx="73.500" cy="55" rx="4.500" ry="6.500" /></g>}
    <path d={kid ? "M26 48Q26 28 50 28T74 48Q76 54 75 62 72 81 50 81T25 62Q24 54 26 48Z" : FACE} fill={h.skin} />{beard}{h.hair(covers)}
    {!h.noEyes && <><g fill={K}><ellipse cx="40" cy={ey} rx={kid ? 4.600 : 3.100} ry={kid ? 5.200 : 3.600} /><ellipse cx="60" cy={ey} rx={kid ? 4.600 : 3.100} ry={kid ? 5.200 : 3.600} /></g><g fill={W}><circle cx="41.200" cy={ey - 1.500} r={kid ? 1.800 : 1.200} /><circle cx="61.200" cy={ey - 1.500} r={kid ? 1.800 : 1.200} /></g></>}
    {!h.noEyes && s(kid ? "M36 47Q40 45 43 46.500M57 46.500Q60 45 64 47" : "M34.500 44.500Q40 41 45 43.500M55 43.500Q60 41 65.500 44.500", h.brow ?? "#2a1d1c", h.lip ? 1.800 : 2.600)}
    {h.lip && !h.noEyes && s("M36.700 51 34.500 49M63.300 51 65.500 49", K, 1.600)}
    <path d={kid ? "M47.500 63Q50 65.500 52.500 63" : "M46.500 60Q50 63.500 53.500 60"} fill="none" stroke={h.shade} strokeWidth="2.400" strokeLinecap="round" />
    <g fill="#f07a6a" opacity=".28"><circle cx={kid ? 32 : 34} cy={kid ? 66 : 62} r={kid ? 5.500 : 4} /><circle cx={kid ? 68 : 66} cy={kid ? 66 : 62} r={kid ? 5.500 : 4} /></g>
    {h.mouth ?? <path d="M41 67.500Q50 70 59 67.500 57 76.500 50 76.500T41 67.500Z" fill={W} stroke={h.lip ?? "#7a3430"} strokeWidth={h.lip ? 2.600 : 1.800} strokeLinejoin="round" />}
    {h.extra}{hat}
  </g></>;
};
export const HEADS = ALL.map((h) => ({ id: h.id, name: h.name, cuts: !!h.cuts, draw: One(h) }));
