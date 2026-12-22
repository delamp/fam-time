import type { ReactNode } from "react";

const K = "#15182B", P = "#F6F4EF", B = "#2546E8", V = "#F2482B", M = "#FFB71B", R = "#FFB9CF", G = "#0C6B57", S = "#A9D3F5";
const c = (x: number, y: number, r: number, f: string, k?: string) => <circle key={k ?? `${x}-${y}-${r}`} cx={x} cy={y} r={r} fill={f} />;
const rings = (x: number, y: number, list: [number, string][]) => list.map(([r, f], i) => c(x, y, r, f, "r" + i + x));
const n = (k: number) => Array.from({ length: k }, (_, i) => i);
const flower = (x: number, y: number, s: number, f: string, mid: string) => (
  <g key={`f${x}`}>{n(8).map((i) => <ellipse key={i} cx={x} cy={y - s * 0.62} rx={s * 0.3} ry={s * 0.45} fill={f} transform={`rotate(${i * 45} ${x} ${y})`} />)}{c(x, y, s * 0.42, mid)}{c(x, y, s * 0.18, K)}</g>
);

const ART: Record<string, [string, ReactNode]> = {
  farm: [P, <>{c(84, 32, 22, V)}{n(9).map((i) => <path key={i} d={`M${i * 15 - 4} -2 C${i * 15 + 14} 22 ${i * 15 - 12} 46 ${i * 15 + 8} 74 L${i * 15 + 15} 74 C${i * 15 - 3} 46 ${i * 15 + 21} 22 ${i * 15 + 4} -2Z`} fill={K} />)}</>],
  lake: [S, <>{c(88, 40, 20, V)}<path d="M30 20h32v3H30zM34 22h2v14h-2zM56 22h2v14h-2z" fill={K} /><rect x="26" y="34" width="42" height="8" fill={P} />{[[42, B], [51, P], [60, B]].map(([y, f], i) => <path key={i} d={`M-6 ${y}${n(9).map(() => "q4 -6 8 0t8 0").join("")} V80 H-6Z`} fill={f as string} />)}</>],
  garden: [R, <><g fill={V} stroke={K} strokeWidth="4"><path d="M58 38C40 2 12 4 14 24c2 16 26 20 44 14Z" /><path d="M62 38C80 2 108 4 106 24c-2 16-26 20-44 14Z" /></g><g fill={B} stroke={K} strokeWidth="4"><path d="M58 40C36 40 26 56 36 64c10 6 20-8 22-24Z" /><path d="M62 40c22 0 32 16 22 24-10 6-20-8-22-24Z" /></g>{c(30, 20, 5, M)}{c(90, 20, 5, M)}<rect x="57" y="18" width="6" height="42" rx="3" fill={K} /></>],
  putting: [G, <>{rings(80, 46, [[60, "#13806A"], [46, G], [33, "#13806A"], [20, G]])}<ellipse cx="80" cy="46" rx="9" ry="3.5" fill={K} /><path d="M79 8h2v38h-2z" fill={P} /><path d="M81 8l22 8-22 8z" fill={M} />{c(24, 56, 6, P)}</>],
  minigolf: [K, <>{n(4).flatMap((r) => n(8).map((q) => { const x = q * 20 - (r % 2) * 10, y = r * 20 + 6, f = [M, V, R, S, P, B][(r * 5 + q * 7) % 6]; return <g key={`${r}${q}`}>{c(x, y, 8.6, f)}{c(x + 2, y + 1, 4.2, K)}{c(x + 0.6, y - 0.6, 1.2, P)}</g>; }))}</>],
  bowling: [V, <>{[50, 66, 82, 98].map((x) => <path key={x} d={`M${x} 14c5 0 5 6 3 12 6 10 7 24 4 38h-14c-3-14-2-28 4-38-2-6-2-12 3-12Z`} fill={P} />)}{[50, 66, 82, 98].map((x) => <path key={x} d={`M${x - 4} 25h8v2h-8z`} fill={K} />)}{c(24, 54, 24, B)}{c(22, 42, 2.6, K)}{c(30, 44, 2.6, K)}{c(25, 50, 2.6, K)}</>],
  pottery: [R, <><rect y="62" width="120" height="12" fill={K} /><path d="M12 24h16c-2 8 8 12 8 22 0 8-4 12-6 16H10c-2-4-6-8-6-16 0-10 10-14 8-22Z" fill={B} /><path d="M46 8h10v20c12 6 14 22 6 34H40c-8-12-6-28 6-34Z" fill={G} /><path d="M70 36h26l-4 26H74Z" fill={M} /><path d="M100 26h12c-2 8 8 10 8 20s-6 12-8 16h-12c-2-4-8-6-8-16s10-12 8-20Z" fill={V} /><path d="M4 42h32v4H4zM36 42h30v4H36zM71 44h24v3H71z" fill={P} /></>],
  painting: [P, <>{rings(38, 74, [[62, V], [52, M], [42, B], [32, R], [22, G], [12, K]])}{rings(108, 4, [[44, B], [35, V], [26, M], [17, G], [8, P]])}{c(72, 40, 3, M)}{c(86, 60, 2.4, K)}</>],
  trains: [M, <>{n(14).map((i) => <path key={i} d="M60 34L-30 26V42Z" fill={i % 2 ? V : M} transform={`rotate(${i * 25.7} 60 34)`} />)}<rect y="54" width="120" height="20" fill={K} />{rings(60, 34, [[26, K], [21, B], [14, K], [7, M], [3.5, P]])}<path d="M44 56h32l8 16H36Z" fill={P} /></>],
  fossils: [M, <>{n(26).map((i) => { const a = i * 0.42, r = 2 + i * 1.02; return c(58 + r * Math.cos(a), 36 + r * Math.sin(a), 1.6 + i * 0.36, [K, V, P][i % 3], "s" + i); })}</>],
  skydive: [B, <>{n(12).map((i) => <rect key={i} x={i * 10 + 3} y={(i * 17) % 40} width="2" height={18 + (i * 7) % 26} rx="1" fill={i % 3 ? S : R} opacity=".8" />)}{c(60, 38, 25, M)}<g stroke={K} strokeWidth="5" strokeLinecap="round" fill="none"><path d="M46 40l26-6M46 40l-10-12M46 40l-10 8M72 34l8-12M72 34l12 8" /></g>{c(78, 31, 5, V)}</>],
  cosm: [K, <>{rings(60, 62, [[56, B], [44, "#4C68EE"], [33, V], [22, M], [11, R]])}<rect y="60" width="120" height="14" fill={K} />{n(12).map((i) => <rect key={i} x={i * 10 + 1.5} y="58" width="7" height="16" rx="3.5" fill={i === 5 || i === 6 ? V : "#2A2F4C"} />)}</>],
  racing: [K, <><path d="M-6 62C26 62 30 14 60 14s34 38 66 30" stroke={V} strokeWidth="34" fill="none" /><path d="M-6 62C26 62 30 14 60 14s34 38 66 30" stroke={P} strokeWidth="29" fill="none" /><path d="M-6 62C26 62 30 14 60 14s34 38 66 30" stroke="#2A2F4C" strokeWidth="24" fill="none" />{[[-6, M], [0, R], [6, S]].map(([d, f], i) => <path key={i} d="M-6 62C26 62 30 14 60 14s34 38 66 30" stroke={f as string} strokeWidth="2" strokeDasharray="22 12" fill="none" transform={`translate(0 ${d})`} />)}</>],
  glass: [K, <><path d="M-4 10l56 20-1.500 5L-6 15Z" fill="#8C90B4" />{rings(74, 38, [[32, "#7A1E1C"], [26, V], [19, "#FF8A24"], [12, M], [6, "#FFF1BF"]])}</>],
  jazz: [B, <>{c(92, 24, 18, M)}{n(12).map((i) => <rect key={i} x={i * 10} y={[34, 28, 30, 36, 44, 52, 56, 50, 42, 32, 26, 34][i]} width="9.300" height="60" fill={P} />)}{[0, 1, 3, 4, 7, 8, 9].map((i) => <rect key={"k" + i} x={i * 10 + 7} y={[34, 28, 30, 36, 44, 52, 56, 50, 42, 32, 26, 34][i]} width="5" height="18" fill={K} />)}<g fill={R}>{c(24, 18, 4, R)}<path d="M26.500 2h2v16h-2z" /></g></>],
  cocktail: ["#0A3F36", <>{[[18, 20, -30], [102, 20, 30], [16, 54, 30], [104, 54, -30]].map(([x, y, a], i) => <ellipse key={i} cx={x} cy={y} rx="24" ry="9" fill={i % 2 ? "#16866F" : G} transform={`rotate(${a} ${x} ${y})`} />)}{c(60, 34, 29, K)}<path d="M42 22h36c0 14-8 20-18 20S42 36 42 22Z" fill={V} /><path d="M42 22h36l-.5 4h-35Z" fill={R} /><path d="M59 42h2v20h-2zM50 62h20v3H50z" fill={P} />{c(78, 20, 6, M)}</>],
  bloom: ["#3A1030", <>{flower(24, 28, 26, V, M)}{flower(60, 44, 24, M, P)}{flower(94, 26, 28, R, V)}{flower(112, 62, 16, S, M)}{flower(6, 66, 16, P, B)}</>],
  strand: [V, <>{n(16).map((i) => <path key={i} d="M60 72L-60 60V84Z" fill={i % 2 ? "#B02B14" : V} transform={`rotate(${i * 22.5} 60 72)`} />)}{rings(60, 74, [[46, M], [41, K], [36, M]])}{n(9).map((i) => <path key={"l" + i} d="M59.300 74h1.400v-36h-1.400z" fill={K} transform={`rotate(${i * 22.5 - 90} 60 74)`} />)}{rings(60, 74, [[21, K], [17, R]])}</>],
  pasta: [V, <>{rings(52, 36, [[34, P], [28, "#E6E2D3"]])}{[[44, 42], [60, 42], [52, 28]].map(([x, y]) => <g key={x + y} fill="none" stroke={K} strokeWidth=".9">{[13, 10, 7, 4].map((r) => <circle key={r} cx={x} cy={y} r={r} fill={M} />)}</g>)}<path d="M98 10h2v14h2V10h2v14h2V10h2v18c0 3-2 5-3 5l-2 40h-3l1-40c-2 0-3-2-3-5Z" fill={K} /></>],
};
const FALLBACK: [string, ReactNode] = [B, <>{rings(60, 36, [[44, M], [33, V], [22, R], [11, K]])}</>];

export function Art({ id, className }: { id: string; className?: string }) {
  const [bg, art] = ART[id] ?? FALLBACK;
  return (
    <svg className={className} viewBox="0 0 120 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="120" height="72" fill={bg} />
      {art}
    </svg>
  );
}
