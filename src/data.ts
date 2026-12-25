// Names, house names and drive times stay out of this public code. The Google script sends them
// only to someone with the family link or the admin passcode.
export let HOUSES: string[] = [];
/** Who votes, grouped in the same order as HOUSES. */
export let PEOPLE: string[][] = [];
/** The first person on the list runs Fam Time. Only their own link shows Manage. */
export const runsIt = (person: string) => !!person && PEOPLE[0]?.[0] === person;
export const everyone = () => PEOPLE.flat();
export const homeOf = (person: string) => PEOPLE.findIndex((l) => l.includes(person));
let DRIVES: Record<string, number[]> = {};
export function setHouses(houses: string[], people: string[][], drives: Record<string, number[]>) { HOUSES = houses; PEOPLE = people; DRIVES = drives; }

/** Who wears which icon, and how the icons are dressed. The script sends both. */
export type Style = { season: "auto" | "base" | "christmas" | "winter"; hidden: string[] };
let FACES: Record<string, string> = {}, STYLE: Style = { season: "auto", hidden: [] };
export function setFaces(f: Record<string, string>, s?: Style) { FACES = f; if (s) STYLE = s; }
/** The icon without its look or facial hair, and the look if they chose to keep one all year. */
export const bare = (id: string) => /^[ah]\d\d?/.exec(id)?.[0] ?? "";
/** Takes an icon apart: h1c-B0C0 is face h1, its Christmas look, then hat, glasses, earrings and facial hair. */
export function wearing(id: string) {
  const m = /^[ah]\d\d?([bcw]?)(?:([A-G])|-(\w)(\w)(\w)(\w))?$/.exec(id);
  return { base: bare(id), pin: m?.[1] ?? "", hat: m?.[3] ?? "0", eyes: m?.[4] ?? "0", ears: m?.[5] ?? "0", beard: m?.[6] ?? m?.[2] ?? "0" };
}
export type Wearing = ReturnType<typeof wearing>;
export const wear = (x: Wearing) => { const a = x.hat + x.eyes + x.ears + x.beard; return x.base + x.pin + (a === "0000" ? "" : `-${a}`); };
export const PINS = { b: "base", c: "christmas", w: "winter" } as const;
export const pinOf = (person: string) => wearing(FACES[person] ?? "").pin as "" | keyof typeof PINS;
export const faceOf = (person: string) => (FACES[person] ? bare(FACES[person]) : "") || `a${everyone().indexOf(person) + 1}`;
/** Their icon with everything they've put on it. */
export const fullOf = (person: string) => FACES[person] || faceOf(person);
export const wearer = (id: string) => [...everyone(), ...kids()].find((p) => faceOf(p) === id) ?? "";
export const style = () => STYLE;
/** Christmas hats in December, winter hats in January and February, and no hats after that. */
export const seasonLook = (month = new Date().getMonth()) => (month === 11 ? "christmas" as const : month < 2 ? "winter" as const : "base" as const);
export const lookNow = () => (STYLE.season === "auto" ? seasonLook() : STYLE.season);

export type Outing = {
  id: string;
  name: string;
  place: string;
  lead: string;
  url: string;
  best: string;
  io: string;
  cost: string;
  kid: string;
  /** winter, spring, summer, fall: B best, G good, - not a fit */
  seasons: string;
  meet: string;
  area: string;
  group: "fam" | "two" | "custom";
};

const o = (
  group: "fam" | "two", id: string, name: string, place: string, url: string, lead: string,
  best: string, io: string, cost: string, kid: string, seasons: string,
  meet: string, area: string,
): Outing => ({ group, id, name, place, url, lead, best, io, cost, kid, seasons, meet, area });

export const OUTINGS: Outing[] = [
  o("fam", "farm", "Pettit Creek Farms", "337 Cassville Rd, Cartersville", "https://pettitcreekfarms.com", "Camels, zebras, kangaroos and a giraffe.", "Spring", "Outdoors", "About $32 for two", "Great with a toddler", "GBG-", "13:40", "Cartersville"),
  o("fam", "lake", "Lake Allatoona", "Holiday Harbor Marina, Acworth", "https://www.holidayharbormarina.com/boat-rentals", "Half a day on a pontoon, all four houses on one boat.", "Late spring, early fall", "Outdoors", "About $95 a house", "Toddlers need a life jacket", "-BGB", "12:45", "Acworth"),
  o("fam", "garden", "Smith-Gilbert Gardens", "2382 Pine Mountain Rd, Kennesaw", "https://www.smithgilbertgardens.com", "A house full of butterflies and 17 acres of garden.", "Early summer", "Outdoors", "About $26 for two", "Great with a toddler", "-GB-", "13:30", "Kennesaw"),
  o("fam", "putting", "Painted Pickle", "279 Ottley Dr NE, Atlanta", "https://paintedpickle.com", "Mini golf, pickleball and a full kitchen.", "Summer", "Mostly indoors", "$20 for two, golf only", "Good with a toddler", "G-B-", "15:00", "Midtown"),
  o("fam", "minigolf", "Outrageous Mini Golf", "3736 Atlanta Hwy, Hiram", "https://www.omgminigolf.com/", "Two black-light courses and an arcade.", "Fall", "Indoors", "About $22 to $38 for two", "Good with a toddler, but dark", "G--B", "15:30", "Dallas and Hiram"),
  o("fam", "bowling", "Stars and Strikes", "2400 Hiram Acworth Hwy, Dallas", "https://starsandstrikes.com/locations/dallas-ga/", "Bowling, a big arcade and laser tag.", "Winter", "Indoors", "About $25 to $60 for two", "Good with a toddler", "B-GG", "15:00", "Dallas and Hiram"),
  o("fam", "pottery", "Just Kiln’ Time", "27 Atlanta St SE, Marietta", "https://www.justkilntime.com/", "Paint a mug or a very small handprint.", "Fall", "Indoors", "About $40 to $80 for two", "Great with a toddler", "G--B", "15:30", "Marietta Square"),
  o("fam", "painting", "Muse Paintbar", "925 Battery Ave SE, The Battery", "https://www.musepaintbar.com/", "One artist, one picture, very different results.", "Winter", "Indoors", "About $70 to $100 for two", "Better at 5 and up", "B--G", "14:15", "The Battery"),
  o("fam", "trains", "Southern Museum", "2829 Cherokee St, Kennesaw", "https://www.southernmuseum.org/", "Real trains and a hands-on play area.", "Winter", "Indoors", "$20 for two", "Great with a toddler", "B-G-", "14:15", "Kennesaw"),
  o("fam", "fossils", "Tellus Science Museum", "100 Tellus Dr, Cartersville", "https://tellusmuseum.org/visit/visitor-information/", "Dinosaurs overhead, fossils to dig, gems to pan.", "Summer", "Indoors", "$40 for two", "Great with a toddler", "G-B-", "13:30", "Cartersville"),
  o("fam", "skydive", "iFLY", "2778 Cobb Pkwy SE, near The Battery", "https://www.iflyworld.com/", "A short lesson, then you’re floating.", "Any season", "Indoors", "About $150 to $210 for two", "Must be 3 to fly", "GGGG", "15:45", "The Battery"),
  o("two", "cosm", "Cosm", "85 Centennial Olympic Park Dr NW", "https://www.cosm.com/atlanta", "A live game or film on an 87-foot dome.", "Fall and winter", "Indoors", "Varies by show", "Better for grown-ups", "BG-B", "18:30", "Downtown Atlanta"),
  o("two", "racing", "F1 Arcade", "1115 Howell Mill Rd, West Midtown", "https://f1arcade.com/us/atlanta", "Full-motion racing simulators.", "Any season", "Indoors", "About $40 for two", "Better for grown-ups, 21 and up after 9:00 pm", "GGGG", "18:30", "West Midtown"),
  o("two", "glass", "Decatur Glassblowing", "250 Freeman St, Decatur", "https://www.decaturglassblowing.com/", "Shape molten glass and keep what survives.", "Fall and winter", "Indoors", "From about $104 for two", "Better for grown-ups", "BG-B", "16:00", "Decatur"),
  o("two", "jazz", "Friday Jazz at the High", "1280 Peachtree St NE, Midtown", "https://high.org", "Live jazz in the galleries, third Fridays.", "Any season", "Indoors", "$60 for two", "Better for grown-ups", "GGGG", "18:45", "Midtown"),
  o("two", "cocktail", "Cocktails in the Garden", "1345 Piedmont Ave NE, Midtown", "https://atlantabg.org", "Thursday nights, live music, city lights.", "Late spring to early fall", "Outdoors", "Garden admission", "Better for grown-ups", "-GBG", "18:00", "Midtown"),
  o("two", "bloom", "Gather & Bloom", "4873 N Main St, Acworth", "https://gatherandbloomacworth.com/", "Make an arrangement or pour a candle.", "Any season", "Indoors", "Varies by class", "Better for grown-ups", "GGGG", "19:00", "Acworth"),
  o("two", "strand", "The Strand", "117 N Park Square, Marietta", "https://earlsmithstrand.org/", "Comedy, concerts and films in a 1935 theater.", "Any season", "Indoors", "About $90 and up for two", "Better for grown-ups", "GGGG", "19:00", "Marietta Square"),
  o("two", "pasta", "Cook with a chef", "Marietta, at the chef’s kitchen", "https://www.classpop.com/atlanta/cooking-classes/couples", "Make fresh pasta, then sit down and eat it.", "Winter", "Indoors", "About $120 to $300 for two", "Better for grown-ups", "BG-G", "18:00", "Marietta Square"),
];

export const DINNERS: Record<string, string[]> = {
  Cartersville: ["Jefferson’s", "The Mule House", "El Dorado", "Gondolier Pizza", "Appalachian Grill", "Table 20", "City Cellar and Loft"],
  Acworth: ["Henry’s Louisiana Grill", "1885 Grill", "Mellow Mushroom", "Thai Basil & Sushi Zen", "AG Steakhouse", "Fish Thyme", "Doro’s"],
  Kennesaw: ["Pisano’s", "1885 Grill", "Tacos Del Chavo", "Wasabi", "Elevation Chophouse", "Capers", "Soi 3"],
  "Marietta Square": ["Marietta Square Market", "Gianni & Mac’s", "Marietta Diner", "Glover Park Kitchen", "Mac’s Chophouse", "Hamp & Harry’s", "Thaicoon & Sushi Bar"],
  "Dallas and Hiram": ["Volcano Steak & Sushi", "Texas Roadhouse", "Mellow Mushroom", "La Cocina", "Sushi Kingdom", "The Olive Tree", "Rosa Negra"],
  "The Battery": ["Antico Pizza", "Superica", "Fox Bros. Bar-B-Q", "Walk-On’s", "Yard House", "CRÚ", "Garden & Gun Club"],
  "West Midtown": ["Rreal Tacos", "Flower Child", "Howell’s Kitchen", "Drawbar", "The Optimist", "Forza Storico", "Yalda"],
  Midtown: ["Guru Revolving Sushi", "The Flying Biscuit", "Fire & Stone", "Zocalo", "South City Kitchen", "5Church", "STK"],
  "Downtown Atlanta": ["Ted’s Montana Grill", "Johnny Rockets", "Margaritaville", "Ray’s in the City", "Morton’s"],
  Decatur: ["Farm Burger", "Chai Pani", "My Parents’ Basement", "Kimball House", "No. 246", "The White Bull"],
};

/** Minutes from each house, in the same order as HOUSES. */
export const drives = (id: string): number[] => DRIVES[id] ?? [];

/** An option in a round is an outing id, or "custom:<name>". */
export function outing(id: string): Outing {
  const f = OUTINGS.find((x) => x.id === id);
  if (f) return f;
  const name = id.startsWith("custom:") ? id.slice(7) : id;
  return { id, name, place: "", lead: "", url: "", best: "", io: "", cost: "", kid: "", seasons: "", meet: "14:00", area: "", group: "custom" };
}

export const seasonIndex = (iso: string) => {
  const m = Number(iso.slice(5, 7));
  return m === 12 || m <= 2 ? 0 : m <= 5 ? 1 : m <= 8 ? 2 : 3;
};
const D = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
export const longDate = (iso: string) => D(iso).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
export const shortDate = (iso: string) => D(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
export const clock = (hhmm: string, minus = 0) => {
  const [h, m] = hhmm.split(":").map(Number);
  const t = (h * 60 + m - minus + 1440) % 1440;
  const H = Math.floor(t / 60);
  return `${H % 12 || 12}:${String(t % 60).padStart(2, "0")}\u00a0${H < 12 ? "am" : "pm"}`;
};

export const monthName = (m: string) => D(m + "-01").toLocaleDateString("en-US", { month: "long" });

/** What one person ranked, favorite first. */
export type Stand = { person: string; picks: string[]; dates: string[] };
/** A few days by name, or how many when there are a lot. */
export const dayWords = (l: string[], say: (l: string[]) => string) => (l.length > 5 ? `${l.length} days in ${[...new Set(l.map((x) => monthName(x.slice(0, 7))))].join(" and ")}` : say(l.map(shortDate)));
export const PLACE = ["1st", "2nd", "3rd"];
export type Ranked = { id: string; people: { person: string; at: number }[]; points: number; top: boolean };
/** A first choice is worth 3 points, a second 2, a third 1. Outings go by points. Days go by how many people can come, then points. */
export function ranked(ids: string[], list: Stand[], days: boolean): Ranked[] {
  const all = ids.map((id) => {
    const people = list.map((v) => ({ person: v.person, at: (days ? v.dates : v.picks).indexOf(id) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at);
    return { id, people, points: people.reduce((n, x) => n + Math.max(0, 3 - x.at), 0), firsts: people.filter((x) => x.at === 0).length };
  });
  const by = (a: typeof all[0], b: typeof all[0]) => (days ? b.people.length - a.people.length : 0) || b.points - a.points || b.firsts - a.firsts || b.people.length - a.people.length;
  const sorted = [...all].sort((a, b) => by(a, b) || ids.indexOf(a.id) - ids.indexOf(b.id));
  return sorted.map((x) => ({ id: x.id, people: x.people, points: x.points, top: x.people.length > 0 && by(x, sorted[0]) === 0 }));
}
/** One person's answer: ranked days while we find the day, ranked outings once we're voting. */
export type Answer = { person: string; picks: string[]; dates: string[]; note: string; at: number };
/** The days one person marked free in one month. */
export type Free = { person: string; month: string; days: number[] };
export type PersonLink = { person: string; code: string; at: number; app: boolean };
export type Result = { option: string; date: string; time: string; dinner: string; note: string; booker: string; treat: string; from?: string };
/** Each month goes from "dates" to "vote" to "posted", or gets skipped. */
export type Round = {
  id: string; month: string; stage: "dates" | "vote" | "posted" | "skipped"; open: boolean; note: string;
  deadline: string; dates: string[]; date: string; options: string[]; result: Result | null; createdAt: number; treat?: string;
};
/** One outing, as one person sees it. */
export type Ev = { round: Round; voted: string[]; mine: Answer | null; standing: Stand[] };
export type FamilyState = { me: string; events: Ev[]; past: Result[]; free: Free[] };
export type AdminEv = { round: Round; answers: Answer[]; votes: Answer[] };
export type AdminState = { events: AdminEv[]; past: Result[]; free: Free[]; links: PersonLink[]; first?: { outing: string; note: string; treat: string } | null };
/** They pick days and rank places in one go. */
export const together = (r: Round) => r.stage === "dates" && r.options.length > 1;
/** What to call an outing before we know what it is. */
export const eventName = (r: Round) => (r.result ? outing(r.result.option).name : r.options.length === 1 ? outing(r.options[0]).name : `${monthName(r.month)} outing`);
/** The little ones don't vote. They're free on any day all of their people are. */
export type Kid = { name: string; face: string; with: string[] };
let KIDS: Kid[] = [];
export const setKids = (k: Kid[]) => { KIDS = k; };
export const kids = () => KIDS.map((k) => k.name);
export function withKids(free: Free[]): Free[] {
  const out = free.filter((f) => !kids().includes(f.person));
  for (const k of KIDS) for (const month of new Set(out.map((f) => f.month))) {
    const days = k.with.map((p) => out.filter((f) => f.person === p && f.month === month).flatMap((f) => f.days));
    const all = k.with.length ? days[0].filter((d) => days.every((l) => l.includes(d))) : [];
    if (all.length) out.push({ person: k.name, month, days: all });
  }
  return out;
}
/** Birthdays and anniversaries, the same day every year. `day` is month-day, like 07-04. */
export type Special = { day: string; kind: "birthday" | "anniversary"; who: string[] };
let SPECIAL: Special[] = [];
export const setSpecial = (l: Special[]) => { SPECIAL = l; };
export const specialOn = (date: string) => SPECIAL.filter((x) => x.day === date.slice(5));
export const specialIn = (month: string) => SPECIAL.filter((x) => x.day.slice(0, 2) === month.slice(5) && `${month.slice(0, 5)}${x.day}` >= today()).sort((a, b) => (a.day < b.day ? -1 : 1));
export const specialName = (x: Special) => `${x.who.join(" and ")}’s ${x.kind}`;
/** "July 4 is Dad’s birthday!" for the special days in a list of dates. */
export function specialNews(dates: string[]) {
  const l = dates.filter((d) => specialOn(d).length);
  return l.length > 2 ? `You picked ${l.length} special days. Look for the cakes and hearts.` : l.map((d) => `${longDate(d).split(", ")[1]} is ${specialOn(d).map(specialName).join(" and ")}!`).join(" ");
}
/** One outing on the list means it's already decided, so there's nothing to vote on. */
export const decided = (r: Round) => (r.options.length === 1 ? r.options[0] : "");

export const iso = (month: string, day: number) => `${month}-${String(day).padStart(2, "0")}`;
export const thisMonth = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`; };
export const nextMonths = (count: number) => { const n = new Date(); return Array.from({ length: count }, (_, i) => { const d = new Date(n.getFullYear(), n.getMonth() + i, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; }); };
export const today = () => iso(thisMonth(), new Date().getDate());
/** Who's free each day of a month, best days first; weekends win a tie. */
export function bestDays(free: Free[], month: string) {
  const by: Record<number, string[]> = {};
  for (const f of withKids(free)) if (f.month === month) for (const d of f.days) (by[d] ??= []).push(f.person);
  const weekend = (d: number) => { const w = D(iso(month, d)).getDay(); return w === 6 ? 2 : w === 0 ? 1 : 0; };
  return Object.entries(by).map(([d, people]) => ({ day: Number(d), date: iso(month, Number(d)), people }))
    .filter((x) => x.date >= today()).sort((a, b) => b.people.length - a.people.length || weekend(b.day) - weekend(a.day) || a.day - b.day);
}
export const weekday = (date: string) => D(date).getDay();
