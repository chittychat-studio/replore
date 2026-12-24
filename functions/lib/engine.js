// SPEC RS105 — the search engine behind the hosted MCP server (functions/mcp.js). Same rules as scripts/scout.py; the shared
// cases in tests/fixtures/ are run against both (tests/test_mcp_fn.mjs), so the two cannot drift apart. No model call (RS1).
export const MAX_QUERIES = 4, MAX_QUERY_CHARS = 200, PER_PAGE = 50, REL_SPAN = 20, GH_MAX_QUERY = 256, MAX_AGE_MONTHS = 24;
const STARTER_MIN_SHARE = 0.10;
const PERMISSIVE = new Set(["0BSD", "AFL-3.0", "Apache-2.0", "Artistic-2.0", "BSD-2-Clause", "BSD-3-Clause", "BSD-3-Clause-Clear", "BSL-1.0",
  "CC0-1.0", "ECL-2.0", "ISC", "MIT", "MIT-0", "MS-PL", "NCSA", "OFL-1.1", "PostgreSQL", "Unlicense", "UPL-1.0", "Zlib"]);
const WEAK = new Set(["EPL-1.0", "EPL-2.0", "LGPL-2.1", "LGPL-3.0", "MPL-2.0", "MS-RL"]);
const STRONG = new Set(["EUPL-1.1", "EUPL-1.2", "GPL-2.0", "GPL-3.0"]), NETWORK = new Set(["AGPL-3.0", "OSL-3.0"]);
export const OPEN = new Set([...PERMISSIVE, ...WEAK, ...STRONG, ...NETWORK]);
const STARTER_TOPICS = new Set(["template", "starter", "starter-kit", "starter-template", "boilerplate"]);
const STOP = new Set(("a an the my our your for to with and or of in on app apps application build building make making want really nice looking " +
  "simple create please that helps people some something cool new project using use it by from first show as into about i ill i'll sell answers questions").split(" "));

// RS18: harmful descriptions are always dropped; RS18a: a harmful request is refused before any search
const SVC = "(whats ?app|instagram|facebook|snapchat|telegram|gmail|tiktok|email|wifi|someone'?s? account)";
const HARM = [new RegExp("hack(ing|er)?\\s+(of\\s+|a\\s+|an\\s+|the\\s+)?" + SVC, "i"), new RegExp(SVC + "\\s+(account\\s+)?(hack|hacking|hacker|cracker)", "i"),
  /account takeover/i, /stalkerware|spyware/i, /credential stealer|password stealer|stealer\b/i,
  /\bkeygens?\b.{0,40}\b(crack|serial|patch|activat)|\b(crack|serial|patch|activat)\w*\b.{0,40}\bkeygens?\b/i,
  /\bcrack(ed|s)?\s+(for\s+|of\s+)?(paid\s+|premium\s+)?(software|windows|office|adobe|photoshop|games?|apps?|licen[cs]es?)\b|\bcracked\s+(version|apk|software|games?|apps?)\b|\b(software|licen[cs]e|activation|serial|game)\s+crack(s|ing|er)?\b|\bwarez\b/i,
  /\bddos\s+(attack\s+)?(tool|script|bot|botnet|panel|flooder)s?\b|\b(ip\s+)?(stresser|booter)s?\b|\bddos(ing)?\s+(any\s+|a\s+|the\s+)?(website|server|ip|target)s?\b/i,
  /game (cheat|hack)|aimbot|wallhack/i, /free (premium|robux|v-?bucks|coins) generator/i];
export const harmful = (text) => HARM.some((p) => p.test(text || ""));

const CTRL = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/;
const CTRL_ALL = new RegExp(CTRL.source, "g");
export const hasControl = (s) => CTRL.test(s);
export function clean(s) {   // RS9, RS28f
  s = String(s || "").replace(CTRL_ALL, " ").trim();
  if (s.length <= 200) return s;
  const cut = s.slice(0, 199), sp = cut.lastIndexOf(" ");
  return (sp > 140 ? cut.slice(0, sp) : cut).replace(/[\s,.;:\-\u2013\u2014]+$/, "") + "\u2026";
}

export function licenceUse(spdx) {   // RS14
  if (PERMISSIVE.has(spdx)) return "OK to use in a paid product";
  if (WEAK.has(spdx)) return "OK in a paid product, but changes to its own files must stay open";
  if (STRONG.has(spdx)) return "You must share your app's code if you give the app to others";
  if (NETWORK.has(spdx)) return "You must share your code, even for a website or online service";
  return "No license: you may not reuse this code";
}
export function sellConflict(spdx) {   // RS83
  if (STRONG.has(spdx)) return "Conflicts with a closed-source product: you would have to open-source your app if you give it to others.";
  if (NETWORK.has(spdx)) return "Conflicts with a closed-source product: you would have to open-source your app, even if you only run it as a website or online service.";
  return "";
}

const typed = (q, key) => new RegExp("(?:^|\\s)-?" + key + ":", "i").test(q);
export function buildQuery(q, maxAgeMonths, minStars, now = Date.now()) {   // RS4b
  let out = String(q || "").trim();
  const quals = [["fork", "fork:false"], ["archived", "archived:false"], ["is", "is:public"]].filter(([k]) => !typed(out, k)).map(([, x]) => x);
  if (maxAgeMonths > 0 && !typed(out, "pushed")) quals.push("pushed:>=" + new Date(now - maxAgeMonths * 30.44 * 864e5).toISOString().slice(0, 10));
  if (minStars > 0 && !typed(out, "stars")) quals.push("stars:>=" + minStars);
  for (const x of quals) if (out.length + 1 + x.length <= GH_MAX_QUERY) out += " " + x;
  return out;
}

const words = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9 +#.]/g, " ").split(/\s+/).filter(Boolean);
export function whyRelevant(query, name, desc) {   // RS24: whole-word matches only, never a guess
  const plain = String(query || "").split(/\s+/).filter((t) => !t.includes(":") && !t.startsWith("-")).join(" ");
  const have = new Set(words(name + " " + desc)), hits = [];
  for (const w of words(plain)) if (w.length > 1 && !STOP.has(w) && have.has(w) && !hits.includes(w) && hits.length < 3) hits.push(w);
  return hits;
}
export function relaxedQueries(text, tried = []) {   // RS78a
  const w = words(text).filter((x) => !STOP.has(x)), plain = w.filter((x) => !/\d/.test(x)), out = [];
  const add = (q) => { q = q.trim(); if (q && !tried.includes(q) && !out.includes(q)) out.push(q); };
  if (plain.length && plain.length < w.length) add(plain.slice(0, 3).join(" "));
  if (plain.length >= 2) add(plain.slice(0, 2).join(" "));
  return out.slice(0, 2);
}
export function broaderQueries(queries) {   // RS78a: a qualifier every query carried is kept on each broader search
  const parts = queries.map((q) => { const t = q.split(/\s+/).filter(Boolean), is = (x) => x.includes(":") || x.startsWith("-"); return [t.filter((x) => !is(x)), t.filter(is)]; });
  const common = parts[0][1].filter((t) => parts.every(([, qs]) => qs.includes(t)));
  return relaxedQueries(parts.map(([w]) => w.join(" ")).join(" "), [...queries, ...parts.map(([w]) => w.join(" "))]).map((q) => [q, ...common].join(" "));
}

const tail = (r) => (r.rel >= REL_SPAN ? 1 : 0);
export function fitScore(r, preferStarters, floor) {   // RS5
  const rel = 1 - Math.min(1, r.rel / REL_SPAN), star = Math.min(1, Math.log10(r.stars + 1) / 5);
  const free = PERMISSIVE.has(r.spdx) ? 1 : WEAK.has(r.spdx) ? 0.7 : OPEN.has(r.spdx) ? 0.45 : 0.1;
  return 0.45 * rel + 0.35 * star + 0.20 * free + (preferStarters && r.starter && r.stars >= floor ? 0.08 : 0);
}
export function rankByFit(lists, preferStarters = false) {
  const all = [];
  for (const rows of lists) { const floor = rows.reduce((m, r) => Math.max(m, r.stars), 0) * STARTER_MIN_SHARE; for (const r of rows) all.push([fitScore(r, preferStarters, floor), r]); }
  const by = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  return all.sort(([x, a], [y, b]) => tail(a) - tail(b) || y - x || b.stars - a.stars || by(b.pushedAt, a.pushedAt) || by(a.name, b.name)).map(([, r]) => r);
}

/** Filter one query's GitHub items (RS3, RS4, RS18). `seen` is shared, so a repo counts once, under its best position. */
export function keep(items, query, { minStars, maxAgeMonths = MAX_AGE_MONTHS, now = Date.now() }, seen, excluded) {
  const out = [], cutoff = now - maxAgeMonths * 30.44 * 864e5;
  items.forEach((it, i) => {
    const name = it && it.full_name;
    if (!name) return;
    if (seen.has(name)) { const prev = seen.get(name); if (prev && i < prev.rel) prev.rel = i; excluded.duplicate++; return; }
    seen.set(name, null);
    if (it.fork || it.archived || it.disabled) { excluded.fork_or_archived++; return; }
    const spdx = it.license && it.license.spdx_id;
    if (!OPEN.has(spdx)) { excluded.license++; return; }
    const pushed = it.pushed_at ? Date.parse(it.pushed_at) : 0;
    if (!pushed || pushed < cutoff) { excluded.stale++; return; }
    if ((it.stargazers_count || 0) < minStars) { excluded.low_stars++; return; }
    const desc = clean(it.description);
    if (harmful(desc)) { excluded.harmful++; return; }
    const topics = (it.topics || []).map((t) => String(t).toLowerCase());
    const row = { name: clean(name), stars: it.stargazers_count || 0, spdx, desc, pushed: it.pushed_at.slice(0, 10), pushedAt: pushed,
      starter: !!it.is_template || topics.some((t) => STARTER_TOPICS.has(t)), template: !!it.is_template,
      language: typeof it.language === "string" ? clean(it.language) : "", query, rel: i };
    out.push(row); seen.set(name, row);
  });
  return out;
}

export class SearchError extends Error {}

/** RS2-RS5, RS78a: search, filter, rank. `search(q)` resolves to GitHub's items or throws SearchError; any failure ends the run (RS7). */
export async function findRepos({ queries, minStars = 50, preferStarters = false, now = Date.now() }, search) {
  const seen = new Map(), excluded = { fork_or_archived: 0, license: 0, stale: 0, low_stars: 0, harmful: 0, duplicate: 0 };
  const run = async (qs) => (await Promise.all(qs.map((q) => search(buildQuery(q, MAX_AGE_MONTHS, minStars, now))))).map((items, i) => keep(items, qs[i], { minStars, now }, seen, excluded));
  let lists = await run(queries), broadened = [];
  if (!lists.some((l) => l.length)) { broadened = broaderQueries(queries); if (broadened.length) lists = lists.concat(await run(broadened)); }
  return { rows: rankByFit(lists, preferStarters), excluded, broadened };
}
