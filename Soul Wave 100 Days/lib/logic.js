// Shared logic used by BOTH the website (browser) and the API (server).
// Pure functions only: dates, XP, levels, CAC, pace, and applying updates.
import { CONFIG, defaultData } from '../config.js';

// ---------------------------------------------------------------- dates ----
const DAY = 86400000;
const toUTC = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const fromUTC = (t) => new Date(t).toISOString().slice(0, 10);

export function todayLocal(now = new Date()) {
  // "YYYY-MM-DD" in the challenge's timezone (Asia/Kolkata)
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CONFIG.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
}
export const addDays = (s, n) => fromUTC(toUTC(s) + n * DAY);
export const diffDays = (a, b) => Math.round((toUTC(a) - toUTC(b)) / DAY); // a - b
export const dayOfWeek = (s) => new Date(toUTC(s)).getUTCDay(); // 0 = Sunday
export function weekKey(s) {
  // Monday of the week containing s
  const dow = dayOfWeek(s);
  return addDays(s, -((dow + 6) % 7));
}
export function fmtDate(s, opts = { day: 'numeric', month: 'short' }) {
  return new Date(toUTC(s)).toLocaleDateString('en-IN', { ...opts, timeZone: 'UTC' });
}
export function challengeDays() {
  const n = diffDays(CONFIG.endDate, CONFIG.startDate) + 1;
  return Array.from({ length: n }, (_, i) => addDays(CONFIG.startDate, i));
}
export function challengeWeeks() {
  const out = [];
  for (let w = weekKey(CONFIG.startDate); w <= CONFIG.endDate; w = addDays(w, 7)) out.push(w);
  return out;
}
export function dayNumber(today) {
  return diffDays(today, CONFIG.startDate) + 1; // may be <1 or >100
}
/** Rest days are Sundays: every Sunday inside the challenge. */
export function restSundays() {
  return challengeWeeks().map((w) => addDays(w, 6)).filter((d) => d >= CONFIG.startDate && d <= CONFIG.endDate);
}
export const sundayOf = (s) => addDays(weekKey(s), 6);
export function phaseFor(date) {
  return CONFIG.phases.find((p) => date >= p.start && date <= p.end) || null;
}
export function weeklyTarget(targets, wk) {
  let t = 0;
  for (const x of targets) if (wk >= x.from) t = x.target;
  return t;
}

// ----------------------------------------------------------- data merge ----
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function deepMerge(base, over) {
  if (!isObj(base) || !isObj(over)) return over === undefined ? base : over;
  const out = { ...base };
  for (const k of Object.keys(over)) out[k] = deepMerge(base[k], over[k]);
  return out;
}
/** Stored data + defaults (so newly added config sections always exist). */
export function normalize(stored) {
  const d = deepMerge(defaultData(), isObj(stored) ? stored : {});
  if (!Array.isArray(d.milestones)) d.milestones = defaultData().milestones;
  return d;
}

// --------------------------------------------------------------- update ----
const SAFE_SEG = /^[A-Za-z0-9_-]{1,40}$/;
const TOP_KEYS = new Set(['kits', 'workshops', 'human', 'linkedin', 'corporate', 'blogs', 'rest', 'milestones']);

function resolveSeg(seg, today) {
  if (seg === '@today') return today;
  if (seg === '@week') return weekKey(today);
  if (seg === '@sunday') return addDays(weekKey(today), 6); // this week's rest day
  return seg;
}
function splitPath(path, today) {
  if (typeof path !== 'string') throw new Error('path must be a string');
  const segs = path.split('.').map((s) => resolveSeg(s, today));
  if (!segs.length || !TOP_KEYS.has(segs[0])) throw new Error(`unknown section in path "${path}"`);
  for (const s of segs) {
    if (!SAFE_SEG.test(s) || s === '__proto__' || s === 'constructor' || s === 'prototype') {
      throw new Error(`bad path segment "${s}"`);
    }
  }
  if (segs[0] === 'milestones') throw new Error('use milestone ops to change milestones');
  return segs;
}
function walk(obj, segs, create = true) {
  let o = obj;
  for (const s of segs.slice(0, -1)) {
    if (!isObj(o[s])) { if (!create) return null; o[s] = {}; }
    o = o[s];
  }
  return o;
}
const cleanStr = (v, max = 160) => String(v ?? '').trim().slice(0, max);
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

/**
 * Accepts either:
 *   { ops: [ {op:'add', path:'kits.runs.run1.sales', value:5}, ... ] }
 *   { add: { 'kits.runs.run1.sales': 5 }, set: { 'human.followers': 1200 } }
 */
export function opsFromBody(body) {
  if (!isObj(body)) throw new Error('send a JSON object');
  const ops = Array.isArray(body.ops) ? [...body.ops] : [];
  if (isObj(body.set)) for (const [path, value] of Object.entries(body.set)) ops.push({ op: 'set', path, value });
  if (isObj(body.add)) for (const [path, value] of Object.entries(body.add)) ops.push({ op: 'add', path, value });
  if (!ops.length) throw new Error('no updates found (use "ops", "add" or "set")');
  if (ops.length > 100) throw new Error('too many updates in one request (max 100)');
  return ops;
}

export function applyOps(data, ops, today = todayLocal()) {
  const d = structuredClone(data);
  for (const raw of ops) {
    const op = raw?.op;
    if (op === 'add' || op === 'set' || op === 'unset') {
      const segs = splitPath(raw.path, today);
      const parent = walk(d, segs);
      const key = segs[segs.length - 1];
      if (op === 'unset') { delete parent[key]; continue; }
      if (op === 'add') {
        const n = Number(raw.value);
        if (!Number.isFinite(n)) throw new Error(`"add" needs a number for ${raw.path}`);
        const cur = Number(parent[key]) || 0;
        parent[key] = Math.max(0, Math.round((cur + n) * 100) / 100);
      } else {
        let v = raw.value;
        if (typeof v === 'number' && !Number.isFinite(v)) throw new Error('bad number');
        if (typeof v === 'number') v = Math.max(0, v);
        if (typeof v === 'string') v = cleanStr(v, 200);
        if (v !== null && typeof v === 'object') throw new Error('set only accepts numbers, text, true/false or null');
        parent[key] = v;
      }
    } else if (op === 'milestone') {
      const m = d.milestones.find((x) => x.id === raw.id);
      if (!m) throw new Error(`no milestone with id "${raw.id}"`);
      const p = raw.patch || {};
      if ('title' in p) m.title = cleanStr(p.title) || m.title;
      if ('note' in p) m.note = cleanStr(p.note) || undefined;
      if ('date' in p) { if (p.date !== null && !isDate(p.date)) throw new Error('date must be YYYY-MM-DD'); m.date = p.date; }
      if ('done' in p) { m.done = !!p.done; m.doneAt = m.done ? today : null; }
    } else if (op === 'milestone_add') {
      const p = raw.milestone || {};
      const title = cleanStr(p.title);
      if (!title) throw new Error('milestone needs a title');
      if (p.date != null && !isDate(p.date)) throw new Error('date must be YYYY-MM-DD');
      if (d.milestones.length >= 80) throw new Error('too many milestones');
      d.milestones.push({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title, date: p.date || null, note: cleanStr(p.note) || undefined, done: false, doneAt: null });
    } else if (op === 'milestone_delete') {
      d.milestones = d.milestones.filter((x) => x.id !== raw.id);
    } else {
      throw new Error(`unknown op "${op}"`);
    }
  }
  if (JSON.stringify(d).length > 200000) throw new Error('data too large');
  return d;
}

// -------------------------------------------------------------- summary ----
const sumValues = (o) => Object.values(o || {}).reduce((a, b) => a + (Number(b) || 0), 0);

export function cacBand(cac) {
  if (cac == null) return null;
  return CONFIG.kits.cacBands.find((b) => cac <= b.max);
}

export function runSummary(run, rd, today) {
  const total = diffDays(run.end, run.start) + 1;
  let elapsed = diffDays(today, run.start) + 1;
  elapsed = Math.max(0, Math.min(total, elapsed));
  const sales = Number(rd.sales) || 0;
  const spend = Number(rd.spend) || 0;
  const expected = Math.round((run.goal * elapsed) / total);
  const cac = sales > 0 ? spend / sales : null;
  const state = today < run.start ? 'upcoming' : today > run.end ? 'finished' : 'live';
  return {
    ...run, sales, spend, budget: rd.budget ?? null, total, elapsed, expected, cac,
    band: cacBand(cac), state,
    onPace: sales >= expected,
    budgetLeft: rd.budget != null ? Number(rd.budget) - spend : null,
  };
}

export function summarize(data, today = todayLocal()) {
  const X = CONFIG.xp;
  const runs = CONFIG.kits.runs.map((r) => runSummary(r, data.kits.runs[r.id] || {}, today));
  const kitSales = runs.reduce((a, r) => a + r.sales, 0);
  const kitSpend = runs.reduce((a, r) => a + r.spend, 0);

  const slots = data.workshops.slots || {};
  const seats = Object.values(slots).reduce((a, s) => a + (s.status === 'cancelled' ? 0 : Number(s.headcount) || 0), 0);

  const weeks = challengeWeeks();
  const li = weeks.map((w) => ({ week: w, count: Number(data.linkedin.posts[w]) || 0, target: weeklyTarget(CONFIG.linkedin.targets, w) }));
  const bl = weeks.map((w) => ({ week: w, count: Number(data.blogs.posts[w]) || 0, target: weeklyTarget(CONFIG.blogs.targets, w) }));
  const full = (b) => b.target > 0 && b.count >= b.target;
  const fullBottles = li.filter(full).length + bl.filter(full).length;
  const linkedinPosts = li.reduce((a, b) => a + b.count, 0);
  const blogPosts = bl.reduce((a, b) => a + b.count, 0);

  const corpMessages = sumValues(data.corporate.messages);
  const corpBookings = Number(data.corporate.bookings) || 0;
  const followers = Number(data.human.followers) || 0;
  const milestonesDone = data.milestones.filter((m) => m.done).length;
  const restDays = Object.values(data.rest || {}).filter(Boolean).length;

  const breakdown = {
    'Kit sales': kitSales * X.kitSale,
    'Workshop seats': seats * X.workshopSeat,
    'LinkedIn posts': linkedinPosts * X.linkedinPost,
    'Blogs': blogPosts * X.blog,
    'Corporate messages': corpMessages * X.corporateMessage,
    'Corporate bookings': corpBookings * X.corporateBooking,
    'Followers': Math.floor(followers / 100) * X.per100Followers,
    'Milestones': milestonesDone * X.milestone,
    'Full bottles': fullBottles * X.fullBottleBonus,
    'Rest days': restDays * X.restDay,
  };
  const xp = Object.values(breakdown).reduce((a, b) => a + b, 0);
  let level = 0;
  CONFIG.levels.forEach((l, i) => { if (xp >= l.xp) level = i; });
  const cur = CONFIG.levels[level];
  const next = CONFIG.levels[level + 1] || null;

  return {
    today, day: dayNumber(today), totalDays: challengeDays().length,
    xp, breakdown, level, levelName: cur.name,
    nextLevel: next, levelProgress: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1,
    runs, kitSales, kitSpend, seats, linkedin: li, blogs: bl, fullBottles,
    linkedinPosts, blogPosts, corpMessages, corpBookings, followers, milestonesDone, restDays,
    checkpoint: (() => {
      const c = CONFIG.kits.checkpoint;
      const r = runs.find((x) => x.id === c.run);
      return r && r.spend > c.spendOver ? c.text : null;
    })(),
  };
}
