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
/** The weekday rest day the config rules give a date (or false). */
function ruleRestDay(d) {
  let rule = null;
  for (const r of CONFIG.rest?.rules || []) if (d >= r.from) rule = r;
  return !!rule && dayOfWeek(d) === rule.weekday;
}
/** Every rest day in the challenge: config rules, plus in-app changes (plan: { date: true | false }). */
export function restDays(plan = {}) {
  return challengeDays().filter((d) => (d in (plan || {}) ? !!plan[d] : ruleRestDay(d)));
}
export const isRestDay = (d, plan = {}) => (d in (plan || {}) ? !!plan[d] : ruleRestDay(d));
/** This week's (Mon–Sun) first rest day, or null if the week has none. */
export function restDayOf(s, plan = {}) {
  const wk = weekKey(s);
  for (let i = 0; i < 7; i++) { const d = addDays(wk, i); if (isRestDay(d, plan)) return d; }
  return null;
}
/** Weekly goal blocks: 1–12 Dec, then Monday–Saturday weeks to the end. */
export function goalWeeks() {
  const G = CONFIG.goalWeeks, out = [];
  const push = (start, end) => {
    const sm = fmtDate(start, { month: 'short' }), em = fmtDate(end, { month: 'short' });
    const sd = fmtDate(start, { day: 'numeric' }), ed = fmtDate(end, { day: 'numeric' });
    out.push({ n: out.length + 1, start, end, label: sm === em ? `${sd}–${ed} ${em}` : `${sd} ${sm} – ${ed} ${em}` });
  };
  push(G.first.start, G.first.end);
  for (let mon = addDays(weekKey(G.first.end), 7); mon <= CONFIG.endDate; mon = addDays(mon, 7)) {
    const end = addDays(mon, (G.length || 6) - 1);
    push(mon, end > CONFIG.endDate ? CONFIG.endDate : end);
  }
  return out;
}
/** The week block a date falls in (a Sunday counts toward the next week). */
export function goalWeekOf(date) {
  const ws = goalWeeks();
  return ws.find((w) => date <= w.end) || ws[ws.length - 1];
}

export function phaseFor(date) {
  return (CONFIG.phases || []).find((p) => date >= p.start && date <= p.end) || null;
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
  const old = isObj(stored) ? stored : {};
  const d = deepMerge(defaultData(), old);
  if (!Array.isArray(d.milestones)) d.milestones = defaultData().milestones;
  // Dec 2026: dated milestones became weekly goals. Swap in the new list once,
  // keeping anything already ticked off or added by hand.
  if ((Number(old.version) || 1) < 2) {
    const fresh = defaultData().milestones;
    const kept = (old.milestones || []).filter((m) => m.done && !fresh.some((f) => f.title === m.title));
    const custom = (old.milestones || []).filter((m) => !/^m\d+$/.test(m.id) && !m.done);
    d.milestones = [...fresh, ...kept, ...custom];
    d.version = 2;
  }
  if ((Number(old.version) || 1) < 3) migrateV3(d);
  return d;
}

/**
 * Dec 2026 update: count orders, Run 1 reset to 3, new weekly goal list.
 * Keeps everything already ticked off and every goal added by hand.
 */
function migrateV3(d) {
  if (d.kits?.runs?.run1) d.kits.runs.run1.sales = 3;
  const fresh = defaultData().milestones;
  const norm = (t) => String(t || '').toLowerCase().replace(/startegy/g, 'strategy').trim();
  const removed = new Set(CONFIG.removedMilestones || []);
  let list = (d.milestones || []).filter((m) => !removed.has(m.id));
  for (const m of list) if (/startegy/i.test(m.title)) m.title = m.title.replace(/startegy/gi, 'strategy').replace(/^Corporate Outreach strategy$/i, 'Corporate outreach strategy');
  const byId = new Map(list.map((m) => [m.id, m]));
  for (const f of fresh) {
    const m = byId.get(f.id);
    if (m) {
      if (m.done) continue; // ticked goals stay exactly as they are
      m.title = f.title; m.date = f.date; m.boss = f.boss;
      if (f.note) m.note = f.note; else delete m.note;
    } else if (!list.some((x) => norm(x.title) === norm(f.title))) {
      list.push({ ...f });
    }
  }
  d.milestones = list;
  d.version = 3;
}

// --------------------------------------------------------------- update ----
const SAFE_SEG = /^[A-Za-z0-9_-]{1,40}$/;
const TOP_KEYS = new Set(['kits', 'workshops', 'human', 'linkedin', 'corporate', 'blogs', 'rest', 'restPlan', 'milestones']);

function resolveSeg(seg, today, plan) {
  if (seg === '@today') return today;
  if (seg === '@week') return weekKey(today);
  if (seg === '@rest' || seg === '@sunday') { // this week's rest day (@sunday kept for older agents)
    const r = restDayOf(today, plan);
    if (!r) throw new Error('there is no rest day this week');
    return r;
  }
  return seg;
}
function splitPath(path, today, plan) {
  if (typeof path !== 'string') throw new Error('path must be a string');
  const segs = path.split('.').map((s) => resolveSeg(s, today, plan));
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
/** week number (1, 2, …) → that week's last day; null → not scheduled */
function weekEnd(n) {
  if (n === null || n === '') return null;
  const w = goalWeeks()[Number(n) - 1];
  if (!w) throw new Error(`no week ${n} (weeks run 1–${goalWeeks().length})`);
  return w.end;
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
      const segs = splitPath(raw.path, today, d.restPlan);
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
      if ('week' in p) p.date = weekEnd(p.week);
      if ('date' in p) { if (p.date !== null && !isDate(p.date)) throw new Error('date must be YYYY-MM-DD'); m.date = p.date; }
      if ('done' in p) { m.done = !!p.done; m.doneAt = m.done ? today : null; }
    } else if (op === 'milestone_add') {
      const p = { ...(raw.milestone || {}) };
      if ('week' in p) p.date = weekEnd(p.week);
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


/** The pace pin: orders a run should have by the END of `date` (straight line to the goal). */
export function paceTarget(run, date) {
  const total = diffDays(run.end, run.start) + 1;
  const n = Math.max(0, Math.min(total, diffDays(date, run.start) + 1));
  return Math.round((run.goal * n) / total);
}

export function runSummary(run, rd, today) {
  const total = diffDays(run.end, run.start) + 1;
  let elapsed = diffDays(today, run.start) + 1;
  elapsed = Math.max(0, Math.min(total, elapsed));
  const sales = Number(rd.sales) || 0; // orders
  const expected = elapsed === 0 ? 0 : paceTarget(run, addDays(run.start, elapsed - 1));
  const state = today < run.start ? 'upcoming' : today > run.end ? 'finished' : 'live';
  const daysLeft = state === 'upcoming' ? total : state === 'live' ? total - elapsed + 1 : 0; // incl. today
  const perDay = daysLeft > 0 ? Math.ceil(Math.max(0, run.goal - sales) / daysLeft) : 0;
  // "Behind" only from day N of a run; before that a shortfall is just warming up
  const pace = sales >= expected ? 'on' : elapsed < (CONFIG.kits.behindFromDay || 1) ? 'warming' : 'behind';
  return { ...run, sales, orders: sales, total, elapsed, expected, state, pace, daysLeft, perDay, onPace: pace !== 'behind' };
}

export function summarize(data, today = todayLocal()) {
  const X = CONFIG.xp;
  const runs = CONFIG.kits.runs.map((r) => runSummary(r, data.kits.runs[r.id] || {}, today));
  const kitSales = runs.reduce((a, r) => a + r.sales, 0);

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
  const restDaysDone = restDays(data.restPlan).filter((d) => data.rest?.[d]).length;

  const breakdown = {
    'Kit orders': kitSales * X.kitSale,
    'Workshop seats': seats * X.workshopSeat,
    'LinkedIn posts': linkedinPosts * X.linkedinPost,
    'Blogs': blogPosts * X.blog,
    'Corporate messages': corpMessages * X.corporateMessage,
    'Corporate bookings': corpBookings * X.corporateBooking,
    'Followers': Math.floor(followers / 100) * X.per100Followers,
    'Milestones': milestonesDone * X.milestone,
    'Full bottles': fullBottles * X.fullBottleBonus,
    'Rest days': restDaysDone * X.restDay,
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
    runs, kitSales, kitOrders: kitSales, seats, linkedin: li, blogs: bl, fullBottles,
    linkedinPosts, blogPosts, corpMessages, corpBookings, followers, milestonesDone, restDays: restDaysDone,
  };
}
