// =============================================================================
//  Soul Wave 100-Day Challenge — the website (runs in the browser)
//  Theme: embroidery & punch needle. Buttons, hoops, yarn, thread spools,
//  scissors, butterflies, flowers and rainbows.
// =============================================================================
import { CONFIG } from './config.js';
import {
  todayLocal, addDays, diffDays, weekKey, fmtDate, challengeDays, challengeWeeks,
  phaseFor, applyOps, summarize, normalize, restDays, restDayOf, isRestDay, paceTarget, goalWeeks, goalWeekOf,
} from './lib/logic.js';
import {
  v, logoHoop, button, flower, butterfly, milestoneHoop, punchNeedle, yarnBall, threadCone,
  scissors, threadCutter, pincushion, spool, backgroundDeco,
} from './art.js';

// ------------------------------------------------------------------ state ---
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, val) { try { val == null ? localStorage.removeItem(k) : localStorage.setItem(k, val); } catch {} },
};
const S = {
  data: null, sum: null, rev: 0, updatedAt: null,
  pass: store.get('sw_pass'), editing: false,
  prev: null, pending: 0, queue: Promise.resolve(), renderLater: false, first: true,
};
const today = () => todayLocal();
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
const num = (n) => (Number(n) || 0).toLocaleString('en-IN');
const PAL = ['pink', 'marigold', 'teal', 'lilac', 'sky', 'mint'];
const palAt = (i) => PAL[(i * 7 + (i >> 2)) % PAL.length];
// the challenge starts on a Tuesday, so the first week is shown as "1 Dec", not the Monday before
const wkLabel = (w) => fmtDate(w < CONFIG.startDate ? CONFIG.startDate : w);
const dayName = (d) => fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short' });
const wdShort = (d) => fmtDate(d, { weekday: 'short' });
const bossTitle = () => S.data.milestones.find((m) => m.boss)?.title || 'Final boss: Day 100 showcase';
/** In a day's sheet: is it a rest day, and (edit mode) a button to add or remove it. */
function restTile(day) {
  const plan = S.data.restPlan || {}, on = isRestDay(day, plan);
  const changed = day in plan;
  if (!on && !S.editing) return '';
  return `<div class="tile"><b>💗 ${on ? 'Rest day' : 'Not a rest day'}${on && S.data.rest[day] ? ' · collected' : ''}</b>
    ${S.editing ? `<span class="row" style="gap:6px;margin-top:6px">
      <button type="button" class="btn small" data-rest-plan="${day}" data-on="${on ? '0' : '1'}">${on ? 'Remove rest day' : 'Make this a rest day'}</button>
      ${changed ? `<button type="button" class="btn small ghost" data-rest-reset="${day}">Back to usual</button>` : ''}</span>` : ''}</div>`;
}
const icon = (svg, w = 30) => `<span class="icon" style="width:${w}px">${svg}</span>`;
const svgIcon = (inner, vb = '-20 -20 40 40') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;

// ------------------------------------------------------------ small parts ---
function stepper(path, value, { step = 1, label = '', compact = false, fx = '' } = {}) {
  return `<span class="stepper${compact ? ' compact' : ''}">
    <button type="button" class="minus" data-add="${path}" data-step="${-step}" aria-label="Minus ${step} ${esc(label)}">−</button>
    <input type="number" inputmode="decimal" min="0" value="${Number(value) || 0}" data-set="${path}" aria-label="${esc(label)}">
    <button type="button" class="plus" data-add="${path}" data-step="${step}" data-fx="${fx}" aria-label="Plus ${step} ${esc(label)}">+</button>
  </span>`;
}
const cutLine = (rot = 0) => `<div class="cutline" aria-hidden="true">${scissors(30, rot)}<span></span></div>`;
// a goal is overdue once its WEEK has ended
const msLate = (m, t) => !m.done && !!m.date && goalWeekOf(m.date).end < t;
function msState(m, t) {
  if (m.done) return 'open';
  if (msLate(m, t)) return 'late';
  if (m.boss) return 'boss';
  return 'closed';
}
const msIcon = (m, t) => `<svg class="ms-icon" viewBox="-22 -30 44 46" aria-hidden="true">${milestoneHoop(0, 0, msState(m, t), 1)}</svg>`;

// ------------------------------------------------------------- top bar ---
let shownXP = 0;
function renderTop() {
  const s = S.sum;
  $('#brandName').textContent = CONFIG.brand;
  const dl = $('#dayLabel');
  if (s.day < 1) dl.innerHTML = `Starts in <b>${1 - s.day}</b> day${s.day === 0 ? '' : 's'}`;
  else if (s.day > s.totalDays) dl.innerHTML = `Challenge complete 🌈`;
  else dl.innerHTML = `Day <b>${s.day}</b> of ${s.totalDays}`;
  countUp($('#xpNum'), shownXP, s.xp);
  shownXP = s.xp;
  $('#levelBadge').textContent = `Lv ${s.level + 1} · ${s.levelName}`;
  $('#levelFill').style.width = Math.max(3, Math.round(s.levelProgress * 100)) + '%';
  $('#levelBarWrap').setAttribute('aria-valuenow', Math.round(s.levelProgress * 100));
  $('#levelNext').textContent = s.nextLevel ? `${num(s.nextLevel.xp - s.xp)} to ${s.nextLevel.name}` : 'Max level!';
  const lb = $('#lockBtn');
  lb.innerHTML = S.editing ? icon(svgIcon(punchNeedle(0, 0, .5, 30)), 24) : '🔒';
  lb.classList.toggle('on', S.editing);
  lb.setAttribute('aria-label', S.editing ? 'Lock edit mode' : 'Unlock edit mode');
  document.body.classList.toggle('editing', S.editing);
}
function countUp(el, from, to) {
  if (reduced() || from === to || S.first) { el.textContent = num(to); return; }
  const t0 = performance.now(), dur = 700;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = num(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ------------------------------------------------------------ today card ---
function todayCard() {
  const restD = restDayOf(today(), S.data.restPlan);
  const restLine = restD
    ? `<div class="weekfill">💗 Rest day · ${wdShort(restD)} ${fmtDate(restD)} <span class="dots">${S.data.rest[restD] ? '<span class="chip mint">collected</span>' : '<span class="chip">not yet</span>'}</span></div>`
    : '<div class="weekfill">💗 Rest day <span class="dots"><span class="chip">none this week</span></span></div>';
  const t = today(), s = S.sum, d = S.data, wk = weekKey(t);
  const ph = phaseFor(t);
  const cw = goalWeekOf(t);
  const weekGoals = d.milestones.filter((m) => m.date && goalWeekOf(m.date).n === cw.n && !m.boss);
  const overdue = d.milestones.filter((m) => msLate(m, t));
  const open = [...overdue, ...weekGoals.filter((m) => !m.done)];
  const doneN = weekGoals.filter((m) => m.done).length;
  const daysLeft = diffDays(cw.end, t);
  const li = s.linkedin.find((b) => b.week === wk);
  const bl = s.blogs.find((b) => b.week === wk);
  const dots = (b, c) => b && b.target
    ? `<span class="dots">${Array.from({ length: Math.max(b.target, b.count) }, (_, i) => `<svg viewBox="-10 -10 20 20" aria-hidden="true">${button(0, 0, 8.5, { fill: i < b.count ? v(c) : 'var(--card)', rim: i < b.count ? 'rgba(255,255,255,.5)' : 'var(--line)', stitched: i < b.count, holes: 4 })}</svg>`).join('')}</span>`
    : '<span class="dots muted small">no target</span>';
  const live = s.runs.find((r) => r.state === 'live');
  let runLine = '';
  if (live) {
    runLine = `<div class="weekfill">🧶 ${live.name}: ${num(live.sales)} sold <span class="muted small" style="margin-left:auto">pin ${num(live.expected)} by tonight</span></div>`;
  }
  const humanStarted = t >= CONFIG.human.startsPosting;
  const corpStarted = t >= CONFIG.corporate.messagingStarts;
  return `<section class="card today" aria-labelledby="todayH">
    <svg class="today-fly" viewBox="-30 -30 60 60" aria-hidden="true">${butterfly(0, 0, 1.3, { wing: 'lilac', wing2: 'pink' })}</svg>
    <div class="row between">
      <div>
        <h2 id="todayH">Today · ${dayName(t)}</h2>
        <div class="quest-sub">${ph ? `Phase ${CONFIG.phases.indexOf(ph) + 1}: ${esc(ph.name)}` : s.day < 1 ? 'Warming up' : s.day > s.totalDays ? 'All done!' : 'Breather between phases 🌴'}${s.day >= 1 && s.day <= s.totalDays ? ` · ${s.totalDays - s.day} days left` : ''}</div>
      </div>
      <button class="btn small" type="button" data-jump-today>📍 Find me on the path</button>
    </div>
    <div class="today-grid">
      <div class="mini"><h4>${icon(svgIcon(milestoneHoop(0, 4, 'closed', 1.1), '-20 -20 40 40'), 22)} This week's goals <span class="muted small" style="margin-left:auto">${doneN}/${weekGoals.length}</span></h4>
        <div class="small muted" style="font-weight:700;margin:-2px 0 4px">Week ${cw.n} · ${cw.label} · ${daysLeft <= 0 ? 'last day' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`}</div>
        ${open.length ? open.map((m) => `<div class="todo">${msIcon(m, t)}<span class="t">${esc(m.title)}</span>
          ${msLate(m, t) ? '<span class="d chip red">overdue</span>' : m.note ? `<span class="d chip sky">${esc(m.note)}</span>` : ''}</div>`).join('')
          : `<p class="muted small">${weekGoals.length ? 'All of this week\'s goals done 🌈' : 'No goals this week yet'}</p>`}
      </div>
      <div class="mini"><h4>${icon(spool({ count: 2, target: 3, colors: ['pink', 'sky'] }), 16)} This week's spools</h4>
        <div class="weekfill">💼 LinkedIn <span class="muted small">${li?.count ?? 0}/${li?.target ?? 0}</span>${dots(li, 'sky')}</div>
        <div class="weekfill">✍️ SEO blogs <span class="muted small">${bl?.count ?? 0}/${bl?.target ?? 0}</span>${dots(bl, 'lilac')}</div>
        ${restLine}
        ${humanStarted ? `<div class="weekfill">🌸 Human posts <span class="dots"><span class="chip teal">${num(d.human.posts[wk] || 0)} this week</span></span></div>` : ''}
        ${corpStarted ? `<div class="weekfill">📨 Corporate msgs today <span class="dots"><span class="chip sky">${num(d.corporate.messages[t] || 0)}</span></span></div>` : ''}
        ${runLine}
      </div>
    </div>
  </section>`;
}

// ------------------------------------------------------------------ path ---
const BOARD = { cols: 5, W: 500, padX: 52, rowH: 98, top: 78, r: 27 };
function stonePos(i) {
  const { cols, W, padX, rowH, top } = BOARD;
  const row = Math.floor(i / cols), c = i % cols, sp = (W - 2 * padX) / (cols - 1);
  return { x: row % 2 === 0 ? padX + c * sp : W - padX - c * sp, y: top + row * rowH, row };
}
function trackD(n) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const p = stonePos(i);
    if (i === 0) { d += `M ${p.x} ${p.y}`; continue; }
    const q = stonePos(i - 1);
    if (p.row !== q.row) {
      const dir = q.x > BOARD.W / 2 ? 1 : -1;
      d += ` C ${q.x + 58 * dir} ${q.y} ${p.x + 58 * dir} ${p.y} ${p.x} ${p.y}`;
    } else d += ` L ${p.x} ${p.y}`;
  }
  return d;
}
function pathCard() {
  const t = today(), days = challengeDays(), d = S.data;
  const rows = Math.ceil(days.length / BOARD.cols);
  const H = BOARD.top + (rows - 1) * BOARD.rowH + 76;
  const tIdx = days.indexOf(t);
  const doneN = t > days[days.length - 1] ? days.length : Math.max(0, tIdx + 1);
  const msByDate = {};
  for (const m of d.milestones) if (m.date) (msByDate[m.date] ||= []).push(m);

  let stones = '', signs = '', hoops = '', deco = '';
  days.forEach((day, i) => {
    const p = stonePos(i), ph = phaseFor(day);
    const c = ph ? ph.color : 'sky';
    const cls = day < t ? 'past' : day === t ? 'today' : 'future';
    const fill = cls === 'past' ? v(c) : cls === 'today' ? 'var(--card)' : v(c + '-s');
    stones += `<g class="stone ${cls}" data-stone="${day}" role="button" tabindex="0" aria-label="Day ${i + 1}, ${dayName(day)}${ph ? ', ' + esc(ph.name) : ''}" ${day === t ? 'id="todayStone"' : ''}>
      ${cls === 'today' ? `<circle class="glow" cx="${p.x}" cy="${p.y}" r="${BOARD.r + 11}"/>` : ''}
      <g class="btn-g">${button(p.x, p.y, BOARD.r, {
        fill, rim: cls === 'past' ? 'rgba(255,255,255,.6)' : v(c), stitched: cls === 'past', dashed: cls !== 'past',
      })}</g>
      <text x="${p.x}" y="${p.y + 6}">${i + 1}</text>
      ${day.endsWith('-01') ? `<text class="datelbl" x="${p.x}" y="${p.y + 50}">${fmtDate(day, { month: 'short' })} 1</text>` : ''}
    </g>`;
    if (isRestDay(day, d.restPlan)) {
      const on = !!d.rest[day];
      hoops += `<g data-stone="${day}" aria-hidden="true" transform="translate(${p.x - 25} ${p.y + 25}) scale(.42)">
        <path d="M0 18 C -14 9 -17 1 -14 -5 C -11 -11 -3 -10 0 -4 C 3 -10 11 -11 14 -5 C 17 1 14 9 0 18 Z" style="fill:${on ? 'var(--pink)' : 'var(--card)'};stroke:${on ? 'rgba(0,0,0,.12)' : 'var(--pink)'}" stroke-width="2.4" ${on ? '' : 'stroke-dasharray="4 3"'}/></g>`;
    }
    if (cls === 'today') deco += `<g class="token">${punchNeedle(p.x + 24, p.y - 34, .9, 35)}</g>`;
    // phase signposts: fabric labels with a stitched edge
    const ps = CONFIG.phases.findIndex((x) => x.start === day);
    if (ps >= 0) {
      const ph2 = CONFIG.phases[ps];
      const label = `Phase ${ps + 1} · ${ph2.short}`;
      const w = label.length * 8.3 + 34;
      const x = Math.max(4, Math.min(BOARD.W - w - 4, p.x - w / 2 - (day === t ? 40 : 0)));
      signs += `<g class="sign">
        <rect x="${x}" y="${p.y - 72}" width="${w}" height="28" rx="6" style="fill:${v(ph2.color + '-s')};stroke:${v(ph2.color)}"/>
        <rect x="${x + 4}" y="${p.y - 68}" width="${w - 8}" height="20" rx="4" fill="none" style="stroke:${v(ph2.color)}" stroke-width="1.4" stroke-dasharray="4 3"/>
        <circle cx="${x + 14}" cy="${p.y - 58}" r="3.2" style="fill:var(--card);stroke:${v(ph2.color)}" stroke-width="1.5"/>
        <text x="${x + 23}" y="${p.y - 57}">${esc(label)}</text></g>`;
    }
    const ms = msByDate[day];
    if (ms) {
      const st = ms.every((m) => m.done) ? 'open' : ms.some((m) => !m.done && day < t) ? 'late' : ms.some((m) => m.boss) ? 'boss' : 'closed';
      hoops += `<g data-stone="${day}" role="button" tabindex="0" aria-label="${ms.length} goal${ms.length > 1 ? 's' : ''} due ${dayName(day)}">
        ${milestoneHoop(p.x + 24, p.y + 28, st, 1.12)}
        ${ms.length > 1 ? `<circle cx="${p.x + 38}" cy="${p.y + 18}" r="8" style="fill:var(--ink)"/><text x="${p.x + 38}" y="${p.y + 19}" font-size="11" text-anchor="middle" dominant-baseline="central" style="fill:var(--card);font-weight:800">${ms.length}</text>` : ''}
      </g>`;
    }
  });
  // a few whimsical butterflies and flowers sewn along the edges
  const flutter = [[16, 520, 'sky', 'marigold'], [484, 1010, 'pink', 'teal'], [14, 1510, 'lilac', 'pink']]
    .map(([x, y, a, b], k) => `<g class="flutter" style="animation-delay:${k * 1.3}s">${butterfly(x, y, .8, { wing: a, wing2: b })}</g>`).join('');
  const blooms = [[12, 300, 'pink'], [488, 760, 'lilac'], [488, 1600, 'marigold'], [12, 1240, 'teal']]
    .map(([x, y, c]) => flower(x, y, 11, c, c === 'marigold' ? 'pink' : 'marigold')).join('');
  const last = stonePos(days.length - 1);
  const undated = d.milestones.filter((m) => !m.date);
  return `<section class="card" aria-labelledby="pathH">
    <div class="card-head">${icon(svgIcon(punchNeedle(0, 0, .55, 30)), 30)}<div class="grow"><h2 id="pathH">The stitch path</h2>
      <div class="quest-sub">${fmtDate(CONFIG.startDate)} → ${fmtDate(CONFIG.endDate, { day: 'numeric', month: 'short', year: 'numeric' })} · one button a day · tap any button</div></div></div>
    <div class="board-wrap">
      <svg class="board" viewBox="0 0 ${BOARD.W} ${H}" role="img" aria-label="Stitch path of ${days.length} days">
        <defs><linearGradient id="rb" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}">
          <stop offset="0" style="stop-color:var(--pink)"/><stop offset=".3" style="stop-color:var(--marigold)"/>
          <stop offset=".55" style="stop-color:var(--teal)"/><stop offset=".8" style="stop-color:var(--lilac)"/><stop offset="1" style="stop-color:var(--sky)"/></linearGradient></defs>
        ${blooms}
        <path class="track" d="${trackD(days.length)}"/>
        <path class="track-stitch" d="${trackD(days.length)}"/>
        ${doneN > 1 ? `<path class="track-yarn" d="${trackD(doneN)}" stroke="url(#rb)"/><path class="track-yarn-hi" d="${trackD(doneN)}"/>` : ''}
        ${stones}${signs}${hoops}${deco}${flutter}
        <g transform="translate(${Math.max(14, Math.min(BOARD.W - 230, last.x - 74))} ${last.y + 58})">${flower(0, 0, 8, 'pink', 'marigold')}<text x="14" y="5" font-size="15" style="font-family:var(--font-h);fill:var(--muted)">${esc(bossTitle())}</text></g>
      </svg>
    </div>
    <div class="legend">
      ${CONFIG.phases.map((p, i) => `<span class="chip ${p.color}">P${i + 1} · ${esc(p.name)} · ${fmtDate(p.start)}–${fmtDate(p.end)}</span>`).join('')}
    </div>
    ${undated.length ? `<div class="section-title">📌 Not scheduled yet</div><div class="row">${undated.map((m) => `<span class="chip ${m.done ? 'mint' : ''}">${m.done ? '🌈' : '🔒'} ${esc(m.title)}</span>`).join('')}</div>` : ''}
  </section>`;
}

// ------------------------------------------------------------ priorities ---
const ladderColors = ['pink', 'marigold', 'teal', 'sky', 'lilac'];
function ladderCard() {
  const names = ['Kits', 'Workshops', 'Human account', 'Corporate + LinkedIn', 'SEO blogs'];
  return `<section class="card" aria-labelledby="ladH"><div class="card-head">${icon(threadCutter(30), 30)}<div class="grow"><h2 id="ladH">Quest order</h2></div></div>
    <div class="ladder">${names.map((n, i) => `<span class="rung"><b class="qbtn" style="--c:${v(ladderColors[i])}">${i + 1}</b>${n}</span>`).join('<span class="thread" aria-hidden="true"></span>')}<span class="thread" aria-hidden="true"></span><span class="rung"><b class="qbtn" style="--c:var(--red)">♥</b>Bonus: rest</span></div>
    <div class="drop-note">✂️ Bad week? Snip quests from the bottom up. Kits decide the challenge.</div></section>`;
}

// ------------------------------------------------------------------ kits ---
function jarSVG(run, prevSales) {
  const cols = 13, sx = 11, sy = 9.6, r = 5.2, bottom = 245;
  const cap = 21 * cols;
  const n = Math.min(run.sales, cap);
  let balls = '';
  const fresh = Math.max(0, n - (prevSales ?? n));
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols), c = i % cols;
    const jx = ((i * 37) % 5) / 5 - 0.4;
    const x = Math.min(30.5 + c * sx + (row % 2 ? 5 : 0) + jx, 170);
    const y = bottom - row * sy;
    const isNew = i >= n - fresh;
    const delay = isNew ? ((i - (n - fresh)) % 14) * 70 : 0;
    balls += yarnBall(x, y, r, v(palAt(i)), isNew ? 'ball new' : 'ball', isNew ? `animation-delay:${delay}ms` : '');
  }
  const yAt = (k) => bottom + r - (k / cols) * sy;
  const gy = yAt(run.goal), sty = yAt(run.stretch);
  const star = (x, y) => `<path d="M${x} ${y - 9} l2.6 5.4 6 .8 -4.4 4.1 1.1 5.9 -5.3 -2.9 -5.3 2.9 1.1 -5.9 -4.4 -4.1 6 -.8z" style="fill:var(--marigold)" stroke="rgba(0,0,0,.15)"/>`;
  return `<svg class="jar" viewBox="0 0 200 272" role="img" aria-label="${run.name} yarn jar: ${run.sales} yarn balls, goal ${run.goal}, stretch ${run.stretch}">
    <defs><pattern id="gingham" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" style="fill:var(--card)"/><rect width="5" height="10" style="fill:var(--pink-s)"/><rect width="10" height="5" style="fill:var(--pink-s)" opacity=".8"/><rect width="5" height="5" style="fill:var(--pink)" opacity=".55"/></pattern></defs>
    <rect class="glass" x="18" y="40" width="164" height="222" rx="28"/>
    <g>${balls}</g>
    <line class="goal-line" x1="20" x2="180" y1="${gy}" y2="${gy}"/>
    <rect x="22" y="${gy - 19}" width="34" height="16" rx="4" style="fill:var(--pink)"/><text x="39" y="${gy - 7}" text-anchor="middle" style="fill:#fff">${run.goal}</text>
    <line x1="20" x2="180" y1="${sty}" y2="${sty}" style="stroke:var(--marigold)" stroke-width="2" stroke-dasharray="3 6"/>
    ${star(160, sty - 6)}<text x="142" y="${sty - 6}" text-anchor="end">${run.stretch}</text>
    <rect x="34" y="52" width="10" height="80" rx="5" fill="#fff" opacity=".45"/>
    <path d="M26 44 Q 22 18 44 14 L156 14 Q 178 18 174 44 Q 100 54 26 44 Z" fill="url(#gingham)" stroke="rgba(0,0,0,.1)"/>
    <path d="M30 40 Q 100 50 170 40" fill="none" style="stroke:var(--pink)" stroke-width="5"/>
    <path d="M100 44 q -16 -14 -22 2 q 8 6 22 -2 q 16 -14 22 2 q -8 6 -22 -2 m0 0 l -8 14 m 8 -14 l 8 14" style="fill:var(--pink);stroke:var(--pink)" stroke-width="2" stroke-linejoin="round"/>
    ${run.sales > cap ? `<text x="100" y="10" text-anchor="middle">+${run.sales - cap}</text>` : ''}
  </svg>`;
}
function kitsCard() {
  const s = S.sum, t = today();
  const prev = S.prev?.runs || {};
  const runs = s.runs.map((r) => {
    const pct = Math.min(100, (r.sales / r.goal) * 100);
    const tick = Math.min(100, (r.expected / r.goal) * 100);
    const statusLine = r.state === 'upcoming'
      ? `<span class="chip sky">Starts ${fmtDate(r.start)} · in ${diffDays(r.start, t)} day${diffDays(r.start, t) === 1 ? '' : 's'}</span>`
      : r.state === 'finished'
        ? `<span class="chip ${r.sales >= r.goal ? 'mint' : 'red'}">${r.sales >= r.stretch ? '⭐ Stretch hit!' : r.sales >= r.goal ? '🌈 Goal hit!' : 'Run ended'}</span>`
        : r.pace === 'on' ? '<span class="chip mint">🦋 On pace</span>'
        : r.pace === 'warming' ? '<span class="chip sky">🌱 Warming up</span>'
        : `<span class="chip marigold">🐌 Behind by ${num(r.expected - r.sales)}</span>`;
    const band = r.band
      ? `<span class="badge ${r.band.tone}">${r.band.emoji} ${r.band.label} · CAC ${inr(r.cac)}</span>`
      : `<span class="badge none">CAC shows after the first sale</span>`;
    return `<div class="run">
      <div class="run-top"><div style="flex:1;min-width:0"><h3>${esc(r.name)} <span class="muted small">· ${fmtDate(r.start)}–${fmtDate(r.end)}</span></h3>
        <div class="quest-sub">${esc(r.subtitle)}</div></div>${statusLine}</div>
      <div class="jar-row">
        ${jarSVG(r, prev[r.id])}
        <div class="stats">
          <div class="stat"><span class="lbl">Sales</span><span class="big">${num(r.sales)}<span class="muted small"> / ${r.goal}</span></span></div>
          <div><div class="pace" title="Yarn = sales, pin = ${r.ramp ? 'the weekly ramp target' : `where a straight path to ${r.goal} would be`} by the end of today"><div class="fill" style="width:${pct}%"></div>${r.state !== 'upcoming' ? `<div class="tick" style="left:calc(${tick}% - 6px)"></div>` : ''}</div>
            <div class="small muted" style="font-weight:700;margin-top:4px">${r.state === 'upcoming' ? `Pace pin starts ${fmtDate(r.start)}` : `Day ${r.elapsed}/${r.total} · pace pin: ${num(r.expected)}`}</div>
            ${r.ramp ? `<div class="small muted ramp">Weekly ramp: ${r.ramp.map((x) => `<span class="${t > x.by && r.sales >= x.target ? 'hit' : ''}">${x.target} by ${fmtDate(x.by)}</span>`).join(' · ')}</div>` : ''}</div>
          <div class="stat"><span class="lbl">Spend (incl. GST)</span><span style="font-weight:800;font-size:1.1rem">${inr(r.spend)}</span>
            <span class="small muted" style="font-weight:700">${r.budget != null && r.budget !== '' ? `Budget ${inr(r.budget)} · left ${inr(r.budgetLeft)}` : 'Budget: to be set'}</span></div>
          <div>${band}</div>
        </div>
      </div>
      <div class="controls edit-only">
        <div class="ctl">🧶 Sales ${stepper(`kits.runs.${r.id}.sales`, r.sales, { label: `${r.name} sales`, fx: 'sale' })}</div>
        <div class="ctl">💸 Total spend ₹ ${stepper(`kits.runs.${r.id}.spend`, r.spend, { step: 1000, label: `${r.name} spend` })}</div>
        <div class="ctl">🎯 Budget ₹ <span class="stepper"><input type="number" inputmode="decimal" min="0" style="width:120px" value="${r.budget ?? ''}" placeholder="set later" data-set="kits.runs.${r.id}.budget" aria-label="${r.name} budget"></span></div>
      </div>
    </div>`;
  }).join('');
  const tg = CONFIG.kits.totalGoal;
  return `<section class="card q-kits" aria-labelledby="kitsH">
    <div class="card-head"><span class="quest-num qbtn" style="--c:var(--pink)">1</span><div class="grow"><h2 id="kitsH">Kits <span class="chip pink">decides the challenge</span></h2>
      <div class="quest-sub">One yarn ball per sale · ribbon at 200 · star at 250 · +${CONFIG.xp.kitSale} XP per sale</div></div></div>
    <div class="runs">${runs}</div>
    <div class="total-bar"><div class="row between" style="margin-bottom:6px"><b>🏁 Total kit sales</b><span class="small muted" style="font-weight:700">${tg} ${esc(CONFIG.kits.totalGoalLabel)}</span></div>
      <div class="meter"><div class="fill" style="width:${Math.min(100, (s.kitSales / tg) * 100)}%"></div><div class="txt">${num(s.kitSales)} / ${tg}${s.kitSales >= tg ? ' 🔓 unlocked!' : ''}</div></div>
      <div class="small muted" style="margin-top:6px;font-weight:700">Total spend ${inr(s.kitSpend)}${s.kitSales ? ` · blended CAC ${inr(s.kitSpend / s.kitSales)}` : ''}</div></div>
    <div class="small muted" style="margin-top:8px">CAC bands: 💚 ≤ ₹300 Profitable (goal) · 🟢 ≤ ₹380 Green, scale · 🟠 ₹380–430 Amber, hold · 🔴 above ₹430 Red</div>
  </section>`;
}

// ------------------------------------------------------------- workshops ---
function tableSVG(hc, glow) {
  const n = CONFIG.workshops.seatsPerTable;
  let seats = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const x = 60 + Math.cos(a) * 46, y = 60 + Math.sin(a) * 46;
    seats += `<g class="seat">${button(+x.toFixed(1), +y.toFixed(1), 8.5, {
      fill: i < hc ? v(palAt(i + 2)) : 'var(--card)', rim: i < hc ? 'rgba(255,255,255,.55)' : 'var(--line)', holes: 4, stitched: i < hc,
    })}</g>`;
  }
  const blooms = glow ? [0, 1, 2, 3, 4].map((k) => { const a = k * 1.256 + .3; return flower(60 + Math.cos(a) * 16, 60 + Math.sin(a) * 16, 6, PAL[k], 'marigold'); }).join('') : '';
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${seats}
    <rect x="55" y="25" width="10" height="7" rx="2" style="fill:var(--muted)" opacity=".6"/>
    <circle class="top" cx="60" cy="60" r="28"/>${blooms}
    <circle cx="60" cy="60" r="28" fill="none" style="stroke:var(--wood)" stroke-width="5"/>
    <text class="hc" x="60" y="61">${hc}</text></svg>`;
}
function workshopsCard() {
  const d = S.data, t = today();
  const ws = CONFIG.workshops;
  const statusChip = { maybe: '<span class="chip marigold">maybe</span>', cancelled: '<span class="chip red">cancelled</span>', corporate: '<span class="chip sky">corporate</span>', open: '' };
  const cards = ws.weekends.map((w) => {
    const title = `${fmtDate(w.sat, { day: 'numeric' })}–${fmtDate(w.sun)}`;
    if (w.off) return `<div class="weekend off"><h4>${title} <span class="chip">${esc(w.off)}</span></h4><div class="muted small" style="font-weight:700">Weekend off 🌴</div></div>`;
    const tables = [w.sat, w.sun].map((day) => {
      const sl = d.workshops.slots[day] || { headcount: 0, status: 'open' };
      const hc = Number(sl.headcount) || 0;
      const glow = hc >= ws.glowAt && sl.status !== 'cancelled';
      return `<div class="table ${glow ? 'glow' : ''} ${sl.status === 'cancelled' ? 'cancelled' : ''}">
        ${tableSVG(hc, glow)}
        <div class="day">${fmtDate(day, { weekday: 'short' })} ${day < t ? '✓' : ''} ${statusChip[sl.status] || ''}</div>
        <div style="margin-top:6px">${stepper(`workshops.slots.${day}.headcount`, hc, { compact: true, label: `seats ${day}`, fx: 'seat' })}</div>
        <select class="edit-only" data-set="workshops.slots.${day}.status" aria-label="Status for ${dayName(day)}">
          ${['open', 'maybe', 'corporate', 'cancelled'].map((o) => `<option value="${o}" ${sl.status === o ? 'selected' : ''}>${o}</option>`).join('')}
        </select>
      </div>`;
    }).join('');
    return `<div class="weekend"><h4>${title} ${w.maybe ? '<span class="chip marigold">maybe weekend</span>' : ''}</h4><div class="tables">${tables}</div></div>`;
  }).join('');
  const types = Number(d.workshops.typesLive) || 0;
  return `<section class="card q-workshops" aria-labelledby="wsH">
    <div class="card-head"><span class="quest-num qbtn" style="--c:var(--marigold)">2</span><div class="grow"><h2 id="wsH">Workshops</h2>
      <div class="quest-sub">${S.sum.seats} seats filled · each table is a hoop with 12 button seats · blooms at ${ws.glowAt}+ · +${CONFIG.xp.workshopSeat} XP per seat</div></div></div>
    <div class="tile" style="margin-bottom:12px"><div class="row between"><b>🧵 Workshop types live</b><span class="chip ${types >= ws.typesGoal ? 'mint' : 'marigold'}">${types} / ${ws.typesGoal}</span></div>
      <div class="row between"><div class="cones">${Array.from({ length: Math.max(ws.typesGoal, types) }, (_, i) => `<span class="cone ${i < types ? 'on' : ''}">${threadCone(PAL[i % PAL.length], i < types)}</span>`).join('')}</div>${stepper('workshops.typesLive', types, { compact: true, label: 'workshop types live' })}</div></div>
    <div class="weekends">${cards}</div>
  </section>`;
}

// ------------------------------------------------------------ human acct ---
function gardenSVG(f) {
  const { followerGoalLow: lo, followerGoalHigh: hi } = CONFIG.human;
  const max = hi * 1.1;
  const ground = 248;
  const yFor = (val) => ground - 14 - Math.min(1, val / max) * 180;
  const top = yFor(f);
  const len = ground - top;
  let leaves = '';
  for (let y = ground - 26, k = 0; y > top + 16; y -= 30, k++) {
    const s = k % 2 ? 1 : -1;
    leaves += `<path d="M60 ${y} q ${14 * s} -12 ${24 * s} -4 q ${-10 * s} 10 ${-24 * s} 4 z" style="fill:var(--mint)" stroke="rgba(0,0,0,.12)"/>
      <path d="M60 ${y} q ${12 * s} -6 ${22 * s} -4" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1" stroke-dasharray="2 2"/>`;
  }
  const reached = f >= lo;
  return `<svg class="sky-col" viewBox="0 0 120 270" role="img" aria-label="Embroidered flower grown to ${f} followers">
    <defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--marigold-s)"/><stop offset="1" style="stop-color:var(--teal-s)"/></linearGradient></defs>
    <rect width="120" height="270" rx="18" fill="url(#skyg)"/>
    <rect x="4" y="4" width="112" height="262" rx="15" fill="none" style="stroke:var(--blush)" stroke-width="1.5" stroke-dasharray="5 4"/>
    <g opacity=".9"><ellipse cx="30" cy="64" rx="15" ry="6" fill="#fff"/><ellipse cx="39" cy="60" rx="9" ry="6" fill="#fff"/></g>
    ${[[hi, '6K', 'var(--pink)'], [lo, '5K', 'var(--marigold)']].map(([val, l, c]) => `<line x1="8" x2="112" y1="${yFor(val)}" y2="${yFor(val)}" style="stroke:${c}" stroke-width="2" stroke-dasharray="5 4"/><text x="10" y="${yFor(val) - 4}" font-size="12" style="fill:var(--ink);font-weight:800">${l}</text>`).join('')}
    <g class="${reached ? 'flutter' : ''}" opacity="${reached ? 1 : .3}">${butterfly(92, yFor(lo) - 18, .75, { wing: 'lilac', wing2: 'pink' })}</g>
    <g class="grow-g">
      <path d="M60 ${ground} L60 ${top + 6}" style="stroke:var(--mint)" stroke-width="5" stroke-linecap="round"/>
      <path d="M60 ${ground} L60 ${top + 6}" stroke="rgba(255,255,255,.6)" stroke-width="1.4" stroke-dasharray="3 3"/>
      ${leaves}
      <g class="bloom" style="transform-origin:60px ${top}px">${flower(60, top, 18 + Math.min(8, len / 30), 'pink', 'marigold')}</g>
    </g>
    <path d="M0 ${ground} q 30 -8 60 0 t 60 0 V 270 H 0 Z" style="fill:var(--wood-l)"/>
    <path d="M6 ${ground + 8} h108" stroke="rgba(0,0,0,.12)" stroke-dasharray="4 4"/>
  </svg>`;
}
function humanCard() {
  const d = S.data, t = today(), wk = weekKey(t), H = CONFIG.human;
  const f = Number(d.human.followers) || 0;
  const started = t >= H.startsPosting;
  const weeks = challengeWeeks().filter((w) => w >= weekKey(H.startsPosting) && w <= wk);
  return `<section class="card q-human" aria-labelledby="huH">
    <div class="card-head"><span class="quest-num qbtn" style="--c:var(--teal)">3</span><div class="grow"><h2 id="huH">Human account</h2>
      <div class="quest-sub">Personal brand · ${started ? 'posting since' : 'starts posting'} ${fmtDate(H.startsPosting)} · the flower grows with followers · +${CONFIG.xp.per100Followers} XP per 100</div></div></div>
    <div class="human-grid">
      ${gardenSVG(f)}
      <div class="stats">
        <div class="stat"><span class="lbl">Followers</span><span class="big">${num(f)}</span>
          <span class="small muted" style="font-weight:700">Goal ${num(H.followerGoalLow)}–${num(H.followerGoalHigh)} by Day 100 · ${Math.min(100, Math.round((f / H.followerGoalLow) * 100))}% there</span></div>
        <div class="ctl edit-flex edit-only">Set followers ${stepper('human.followers', f, { step: 50, label: 'followers' })}</div>
        <div class="stat"><span class="lbl">Posts this week</span><span class="big">${num(d.human.posts[wk] || 0)}</span></div>
        <div class="ctl edit-flex edit-only">Posts ${stepper(`human.posts.${wk}`, d.human.posts[wk] || 0, { label: 'human posts this week' })}</div>
        ${weeks.length ? `<div class="row">${weeks.map((w) => `<span class="chip ${w === wk ? 'teal' : ''}">${wkLabel(w)}: ${num(d.human.posts[w] || 0)}</span>`).join('')}</div>` : ''}
      </div>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- spools ---
function spoolRow(kind, list) {
  const wk = weekKey(today());
  const prev = S.prev?.[kind] || {};
  const colors = kind === 'blogs' ? ['lilac', 'pink', 'teal', 'marigold'] : ['sky', 'pink', 'marigold', 'teal'];
  return `<div class="spools" data-spools="${kind}">${list.map((b) => {
    const full = b.target > 0 && b.count >= b.target;
    const fresh = prev[b.week] != null && b.count > prev[b.week] ? prev[b.week] : Infinity;
    const future = b.week > wk;
    return `<div class="spool-w ${full ? 'full' : ''} ${b.week === wk ? 'now' : ''} ${b.target === 0 && !b.count ? 'empty-target' : ''} ${future ? 'future' : ''}">
      ${spool({ count: b.count, target: b.target, colors, freshFrom: fresh })}
      ${full ? `<svg class="spool-fly" viewBox="-30 -30 60 60" aria-hidden="true">${butterfly(0, 0, 1, { wing: colors[0], wing2: colors[1] })}</svg>` : ''}
      <div class="cnt">${b.count}/${b.target || '–'}</div>
      <div class="wk">${b.week === wk ? 'This week' : wkLabel(b.week)}</div>
      <div class="bb"><button type="button" data-add="${kind}.posts.${b.week}" data-step="-1" aria-label="Unwind one for week of ${wkLabel(b.week)}">−</button>
        <button type="button" class="plus" data-add="${kind}.posts.${b.week}" data-step="1" data-fx="spool" aria-label="Wind one for week of ${wkLabel(b.week)}">+</button></div>
    </div>`;
  }).join('')}</div>`;
}
function corpCard() {
  const s = S.sum, d = S.data, t = today();
  const startC = CONFIG.corporate.messagingStarts;
  const started = t >= startC;
  const daysSince = started ? diffDays(t, startC) + 1 : 0;
  const streakDays = Array.from({ length: Math.min(daysSince, 90) }, (_, i) => addDays(startC, i));
  let streak = 0;
  for (let i = streakDays.length - 1; i >= 0; i--) {
    const val = Number(d.corporate.messages[streakDays[i]]) || 0;
    if (val > 0) streak++; else if (streakDays[i] !== t) break;
  }
  return `<section class="card q-corp" aria-labelledby="coH">
    <div class="card-head"><span class="quest-num qbtn" style="--c:var(--sky)">4</span><div class="grow"><h2 id="coH">Corporate + LinkedIn</h2>
      <div class="quest-sub">Wind one thread per post · 3 a week from 7 Dec (1–6 Dec: system set-up) · full spool = +${CONFIG.xp.fullBottleBonus} bonus XP</div></div></div>
    <h3>💼 LinkedIn spools <span class="muted small">· ${s.linkedinPosts} posts</span></h3>
    ${spoolRow('linkedin', s.linkedin)}
    <div class="corp-grid">
      <div class="tile"><b>📨 Corporates messaged today</b>
        ${started ? `<span class="big">${num(d.corporate.messages[t] || 0)}</span>
          <span class="small muted" style="font-weight:700">${num(s.corpMessages)} total · ${streak}-day cross-stitch streak · +${CONFIG.xp.corporateMessage} XP each</span>
          <div class="streak" aria-label="Cross-stitch: one X for each day with messages">${streakDays.map((x) => `<i class="${(d.corporate.messages[x] || 0) > 0 ? 'on' : ''} ${x === t ? 'today' : ''}" title="${fmtDate(x)}"></i>`).join('')}</div>
          <div class="edit-only edit-flex">${stepper(`corporate.messages.${t}`, d.corporate.messages[t] || 0, { label: 'corporate messages today' })}</div>`
        : `<span class="small muted" style="font-weight:700">Daily messaging starts ${fmtDate(startC)}. Each day becomes a cross-stitch.</span>`}
      </div>
      <div class="tile"><b>🤝 Corporate workshops booked</b><span class="big">${num(s.corpBookings)}</span>
        <span class="small muted" style="font-weight:700">+${CONFIG.xp.corporateBooking} XP each</span>
        <div class="edit-only edit-flex">${stepper('corporate.bookings', s.corpBookings, { label: 'corporate bookings', fx: 'big' })}</div></div>
    </div>
  </section>`;
}
function blogsCard() {
  const s = S.sum;
  return `<section class="card q-blogs" aria-labelledby="blH">
    <div class="card-head"><span class="quest-num qbtn" style="--c:var(--lilac)">5</span><div class="grow"><h2 id="blH">SEO blogs</h2>
      <div class="quest-sub">2 a week from 7 Dec · ${s.blogPosts} written · +${CONFIG.xp.blog} XP each</div></div></div>
    ${spoolRow('blogs', s.blogs)}
  </section>`;
}
function restCard() {
  const d = S.data, t = today(), thisRest = restDayOf(t, d.restPlan);
  return `<section class="card q-rest" aria-labelledby="reH">
    <div class="card-head"><span class="quest-num qbtn" style="--c:var(--red)">♥</span><div class="grow"><h2 id="reH">Bonus: rest days</h2>
      <div class="quest-sub">Sundays in December, Mondays from January · a pincushion heart each · ${S.sum.restDays} collected · +${CONFIG.xp.restDay} XP each${S.editing ? ' · to move one, tap that day on the stitch path' : ''}</div></div></div>
    <div class="hearts">${restDays(d.restPlan).map((day) => `<button type="button" class="heart ${d.rest[day] ? 'on' : ''} ${day === thisRest ? 'now' : ''}" data-rest="${day}" aria-pressed="${!!d.rest[day]}" aria-label="Rest day, ${dayName(day)}">${pincushion(!!d.rest[day])}<span>${wdShort(day)}</span>${fmtDate(day)}</button>`).join('')}</div>
  </section>`;
}

// ------------------------------------------------------------ milestones ---
function msRow(m, t, inWeek = false) {
  const st = msState(m, t);
  const w = m.date ? goalWeekOf(m.date) : null, cw = goalWeekOf(t);
  const when = inWeek ? (st === 'late' ? '<span class="chip red">overdue</span>' : '')
    : !w ? '<span class="chip">not scheduled</span>'
    : m.boss ? `<span class="chip ${st === 'late' ? 'red' : 'lilac'}">${dayName(m.date)}</span>`
    : `<span class="chip ${st === 'late' ? 'red' : m.done ? 'mint' : w.n === cw.n ? 'marigold' : 'sky'}">Week ${w.n} · ${w.label}${st === 'late' ? ' · overdue' : !m.done && w.n === cw.n ? ' · this week' : ''}</span>`;
  return `<div class="ms ${m.done ? 'done' : ''} ${st === 'late' ? 'late' : ''} ${m.boss ? 'boss' : ''}">
    <button type="button" class="tick ${m.done ? 'on' : ''}" data-ms-toggle="${m.id}" aria-pressed="${m.done}" aria-label="Mark ${esc(m.title)} ${m.done ? 'not done' : 'done'}" ${S.editing ? '' : 'disabled'}>
      <svg viewBox="-20 -20 40 40" aria-hidden="true">${button(0, 0, 17, { fill: m.done ? 'var(--teal)' : 'var(--card)', rim: m.done ? 'rgba(255,255,255,.6)' : 'var(--teal)', holes: 4, stitched: m.done, dashed: !m.done })}</svg></button>
    ${msIcon(m, t)}
    <div class="ms-main"><div class="ms-title">${esc(m.title)}</div><div class="ms-meta">${when}${m.note ? `<span>${esc(m.note)}</span>` : ''}${m.done ? '<span>+50 XP 🌈</span>' : ''}</div></div>
    <div class="ms-actions"><button type="button" data-ms-edit="${m.id}" aria-label="Edit ${esc(m.title)}">✏️</button><button type="button" data-ms-del="${m.id}" aria-label="Delete ${esc(m.title)}">✂️</button></div>
  </div>`;
}
function milestonesCard() {
  const t = today(), ms = S.data.milestones, cw = goalWeekOf(t);
  const byWeek = new Map();
  for (const m of ms.filter((x) => x.date).sort((a, b) => a.date.localeCompare(b.date))) {
    const w = goalWeekOf(m.date);
    if (!byWeek.has(w.n)) byWeek.set(w.n, { w, list: [] });
    byWeek.get(w.n).list.push(m);
  }
  const undated = ms.filter((m) => !m.date);
  const groups = [...byWeek.values()].sort((a, b) => a.w.n - b.w.n).map(({ w, list }) => {
    const done = list.filter((m) => m.done).length;
    const tag = w.end < t ? (done === list.length ? '🌈 done' : 'week over') : w.n === cw.n ? 'this week' : '';
    return `<div class="section-title wk-title ${w.n === cw.n ? 'now' : ''}">Week ${w.n} · ${w.label}<span class="wk-count">${done}/${list.length}${tag ? ` · ${tag}` : ''}</span></div>
      <div class="ms-list">${list.map((m) => msRow(m, t, true)).join('')}</div>`;
  }).join('');
  return `<section class="card" aria-labelledby="msH" id="milestones">
    <div class="card-head">${icon(svgIcon(milestoneHoop(0, 4, 'open', 1.1)), 34)}<div class="grow"><h2 id="msH">Weekly goal hoops</h2>
      <div class="quest-sub">${S.sum.milestonesDone}/${ms.length} finished · +${CONFIG.xp.milestone} XP each · red = week ended, not done${S.editing ? ' · ✏️ to move a goal to another week' : ''}</div></div>
      <button type="button" class="btn pink small edit-only" data-ms-new>+ Add</button></div>
    ${groups}
    ${undated.length ? `<div class="section-title wk-title">📌 Not scheduled yet<span class="wk-count">${undated.length}</span></div><div class="ms-list">${undated.map((m) => msRow(m, t, true)).join('')}</div>` : ''}
  </section>`;
}

// ---------------------------------------------------------------- render ---
function render() {
  if (!S.data) return;
  const active = document.activeElement;
  if (active && $('#app').contains(active) && /INPUT|SELECT|TEXTAREA/.test(active.tagName)) { S.renderLater = true; return; }
  S.sum = summarize(S.data, today());
  const scrolls = {};
  document.querySelectorAll('[data-spools]').forEach((el) => { scrolls[el.dataset.spools] = el.scrollLeft; });
  renderTop();
  const s = S.sum;
  $('#app').innerHTML = [
    `<div class="edit-strip">${icon(svgIcon(punchNeedle(0, 0, .5, 30)), 20)} Edit mode: every stitch saves to the cloud instantly</div>`,
    s.checkpoint ? `<div class="banner" role="alert">${icon(scissors(34), 34)}<span>${esc(s.checkpoint)}</span></div>` : '',
    todayCard(), pathCard(), ladderCard(), cutLine(), kitsCard(), workshopsCard(), humanCard(), corpCard(), blogsCard(), restCard(), cutLine(180), milestonesCard(),
  ].join('');
  document.querySelectorAll('[data-spools]').forEach((el) => {
    const k = el.dataset.spools;
    if (!S.first && scrolls[k] != null) { el.scrollLeft = scrolls[k]; return; }
    const now = $('.spool-w.now', el);
    if (now) el.scrollLeft = now.offsetLeft - el.clientWidth / 2 + now.clientWidth / 2;
  });
  renderFoot();
  // remember counts so the next render can animate new yarn balls and threads
  S.prev = {
    runs: Object.fromEntries(s.runs.map((r) => [r.id, r.sales])),
    linkedin: Object.fromEntries(s.linkedin.map((b) => [b.week, b.count])),
    blogs: Object.fromEntries(s.blogs.map((b) => [b.week, b.count])),
  };
  checkLevelUp();
  S.first = false;
}
function renderFoot() {
  const when = S.updatedAt ? new Date(S.updatedAt).toLocaleString('en-IN', { timeZone: CONFIG.timezone, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'never';
  $('#foot').innerHTML = `
    <div class="foot-logo">${logoHoop(46)}<div><div class="wordmark">SOUL WAVE</div><div class="small">Weave your peace</div></div></div>
    <div>☁️ Saved in the cloud · last update ${esc(when)} IST</div>
    <div>Anyone with this link can view. Editing needs the passcode 🔒</div>
    <div class="row" style="justify-content:center">
      <button type="button" class="btn small" data-make-own>🦋 Make a tracker like this</button>
      <a class="btn small" href="AGENT_API.md" target="_blank" rel="noopener">🤖 Agent API</a>
    </div>`;
}

// ------------------------------------------------------------- celebrate ---
function colors() {
  const cs = getComputedStyle(document.documentElement);
  return PAL.map((p) => cs.getPropertyValue('--' + p).trim());
}
let parts = [], raf = 0;
// Confetti made of craft bits: buttons, little flowers, hearts and thread snips.
function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 60, spread = 1) {
  if (reduced()) return;
  const cv = $('#confetti'), ctx = cv.getContext('2d');
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const cs = colors();
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = (2 + Math.random() * 6) * spread;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4 * spread, r: 4 + Math.random() * 4, c: cs[i % cs.length], rot: Math.random() * 6, vr: Math.random() * .2 - .1, life: 0, shape: i % 4 });
  }
  if (!raf) raf = requestAnimationFrame(tick);
  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.life < 130 && p.y < innerHeight + 20);
    for (const p of parts) {
      p.life++; p.vy += 0.17; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.life / 130); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.c; ctx.strokeStyle = p.c;
      if (p.shape === 0) { // button
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.arc(a * p.r * .3, b * p.r * .3, p.r * .14, 0, 7); ctx.fill(); }
      } else if (p.shape === 1) { // flower
        for (let k = 0; k < 5; k++) { const a = k * 1.2566; ctx.beginPath(); ctx.arc(Math.cos(a) * p.r * .6, Math.sin(a) * p.r * .6, p.r * .45, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#ffe48a'; ctx.beginPath(); ctx.arc(0, 0, p.r * .35, 0, 7); ctx.fill();
      } else if (p.shape === 2) { // thread snip
        ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-p.r * 1.4, 0); ctx.quadraticCurveTo(0, -p.r, p.r * 1.4, 0); ctx.stroke();
      } else { // heart
        const r = p.r * .8; ctx.beginPath(); ctx.moveTo(0, r * .9);
        ctx.bezierCurveTo(-r * 1.6, -r * .2, -r * .6, -r * 1.4, 0, -r * .4); ctx.bezierCurveTo(r * .6, -r * 1.4, r * 1.6, -r * .2, 0, r * .9); ctx.fill();
      }
      ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(tick) : 0;
    if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
  }
}
function floater(text, x, y) {
  if (reduced() || x == null) return;
  const el = document.createElement('div');
  el.className = 'floater'; el.textContent = text;
  el.style.left = (x - 20) + 'px'; el.style.top = (y - 30) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}
function rainbowPop() {
  if (reduced()) return;
  const el = document.createElement('div');
  el.className = 'rainbow-pop';
  el.innerHTML = `<svg viewBox="0 0 200 130">${['pink', 'marigold', 'teal', 'sky', 'lilac'].map((c, i) => `<path d="M ${10 + i * 12} 115 A ${90 - i * 12} ${90 - i * 12} 0 0 1 ${190 - i * 12} 115" fill="none" stroke-width="12" stroke-linecap="round" style="stroke:var(--${c})"/><path d="M ${10 + i * 12} 115 A ${90 - i * 12} ${90 - i * 12} 0 0 1 ${190 - i * 12} 115" fill="none" stroke-width="1.5" stroke-dasharray="4 4" stroke="rgba(255,255,255,.8)"/>`).join('')}
    <ellipse cx="22" cy="112" rx="22" ry="10" fill="#fff"/><ellipse cx="178" cy="112" rx="22" ry="10" fill="#fff"/>
    <g class="fly fly1">${butterfly(60, 60, .9, { wing: 'lilac', wing2: 'pink' })}</g>
    <g class="fly fly2">${butterfly(140, 50, .8, { wing: 'sky', wing2: 'marigold' })}</g>
    <g class="fly fly3">${butterfly(100, 30, .7, { wing: 'pink', wing2: 'teal' })}</g></svg>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2300);
}
let toastT;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600);
}
let pillT;
function pill(msg, err = false) {
  const el = $('#savePill');
  el.textContent = msg; el.classList.add('show'); el.classList.toggle('err', err);
  clearTimeout(pillT);
  if (!err && !/…/.test(msg)) pillT = setTimeout(() => el.classList.remove('show'), 1800);
}
function checkLevelUp() {
  const lvl = S.sum.level;
  const seen = Number(store.get('sw_level') ?? -1);
  if (seen >= 0 && lvl > seen) {
    const box = $('#levelUp');
    box.innerHTML = `<div class="box" role="dialog" aria-label="Level up">
      <svg class="lu-hoop" viewBox="-60 -60 120 120" aria-hidden="true">
        <rect x="-7" y="-58" width="14" height="10" rx="3" style="fill:var(--muted)" opacity=".6"/>
        <circle r="46" style="fill:var(--linen)"/>
        ${['pink', 'marigold', 'teal', 'sky', 'lilac'].map((c, i) => `<path d="M ${-34 + i * 6} 14 A ${34 - i * 6} ${34 - i * 6} 0 0 1 ${34 - i * 6} 14" fill="none" stroke-width="5.5" stroke-linecap="round" style="stroke:var(--${c})"/>`).join('')}
        ${flower(-20, 28, 9, 'pink', 'marigold')}${flower(20, 28, 9, 'lilac', 'marigold')}
        <circle r="46" fill="none" style="stroke:var(--wood)" stroke-width="7"/>
        <g class="flutter">${butterfly(40, -40, .9, { wing: 'lilac', wing2: 'pink' })}</g>
      </svg>
      <h2>Level up!</h2>
      <div class="name">Lv ${lvl + 1} · ${esc(S.sum.levelName)}</div><button class="btn pink" type="button" data-close-level>Yay! Keep stitching</button></div>`;
    box.hidden = false;
    confetti(innerWidth / 2, innerHeight / 2, 160, 1.4);
  }
  if (seen !== lvl) store.set('sw_level', String(lvl));
}

// ------------------------------------------------------------------ data ---
async function load(quiet = false) {
  try {
    const r = await fetch('/api/state', { cache: 'no-store' });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Could not load');
    if (S.pending) return;
    S.data = normalize(j.data); S.rev = j.rev; S.updatedAt = j.updatedAt;
    render();
  } catch (e) {
    if (quiet && S.data) return;
    $('#app').innerHTML = `<div class="banner info">${icon(scissors(34), 34)}<div><b>Couldn't load the tracker.</b><br><span class="small">${esc(e.message)}</span><br><button class="btn small" style="margin-top:8px" type="button" onclick="location.reload()">Try again</button></div></div>`;
  }
}
function send(ops, ev, fx) {
  if (!S.editing) { askPass(); return; }
  const before = S.sum;
  try {
    S.data = applyOps(S.data, ops, today());
  } catch (e) { toast('⚠️ ' + e.message); return; }
  render();
  celebrate(before, S.sum, ev, fx);
  S.pending++;
  pill('Saving…');
  S.queue = S.queue.then(async () => {
    const r = await fetch('/api/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + S.pass, 'x-source': 'website' },
      body: JSON.stringify({ ops }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { lock(); throw new Error('Passcode not accepted, please unlock again'); }
    if (!r.ok) throw new Error(j.error || 'Save failed');
    S.pending--;
    S.rev = j.rev; S.updatedAt = j.updatedAt;
    if (S.pending === 0) { S.data = normalize(j.data); render(); pill('Saved ☁️'); }
  }).catch((e) => {
    S.pending = 0;
    pill('Not saved ⚠️', true);
    toast('⚠️ ' + e.message);
    load(true);
  });
}
function celebrate(a, b, ev, fx) {
  const rect = ev?.target?.getBoundingClientRect?.();
  const x = ev?.clientX || rect?.left, y = ev?.clientY || rect?.top;
  const dxp = b.xp - a.xp;
  if (dxp > 0) floater(`+${dxp} XP`, x, y);
  if (b.fullBottles > a.fullBottles) { toast('🧵 Spool full! A butterfly landed · +25 bonus XP'); confetti(x, y, 70); }
  else if (b.milestonesDone > a.milestonesDone) { rainbowPop(); confetti(innerWidth / 2, innerHeight / 3, 120, 1.2); toast('🌈 Hoop finished! +50 XP'); }
  else if (fx === 'sale' && dxp > 0) confetti(x, y, 24, .7);
  else if (fx === 'big' && dxp > 0) { confetti(x, y, 110, 1.2); toast('🤝 Corporate booking! +100 XP'); }
  else if (fx === 'seat' && dxp > 0) confetti(x, y, 14, .5);
  for (const r of b.runs) {
    const old = a.runs.find((o) => o.id === r.id);
    if (old.sales < r.goal && r.sales >= r.goal) { rainbowPop(); confetti(innerWidth / 2, innerHeight / 3, 200, 1.5); toast(`🌈 ${r.name} hit ${r.goal}!`); }
    else if (old.sales < r.stretch && r.sales >= r.stretch) { confetti(innerWidth / 2, innerHeight / 3, 200, 1.5); toast(`⭐ ${r.name} hit the stretch goal!`); }
  }
}

// ------------------------------------------------------------- dialogs ---
const dlg = $('#dlg');
function openSheet(html) {
  $('#dlgBody').innerHTML = `<div class="dlg-inner">${html}</div><button type="button" class="icon-btn dlg-x" data-close aria-label="Close">✕</button>`;
  if (!dlg.open) dlg.showModal();
}
const closeSheet = () => dlg.open && dlg.close();
dlg.addEventListener('click', (e) => { if (e.target === dlg) closeSheet(); });

function askPass() {
  openSheet(`<h3>🔒 Unlock edit mode</h3><p class="muted small" style="margin:0">Only the owner can edit. Viewers can look around freely.</p>
    <form id="passForm" class="row"><input id="passIn" type="password" autocomplete="current-password" placeholder="Passcode" aria-label="Passcode" style="flex:1;height:46px;border-radius:14px;border:2px dashed var(--line);background:var(--card2);padding:0 14px;font-weight:700">
    <button class="btn pink" type="submit">Unlock</button></form><div id="passErr" class="small" style="color:var(--red);font-weight:800"></div>`);
  setTimeout(() => $('#passIn')?.focus(), 50);
  $('#passForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const p = $('#passIn').value;
    $('#passErr').textContent = 'Checking…';
    try {
      const r = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ passcode: p }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Wrong passcode');
      S.pass = p; S.editing = true; store.set('sw_pass', p);
      closeSheet(); render(); toast('🪡 Edit mode on, tap + to stitch');
    } catch (err) { $('#passErr').textContent = err.message; }
  });
}
function lock() { S.editing = false; S.pass = null; store.set('sw_pass', null); render(); }

function stoneSheet(day) {
  const t = today(), i = challengeDays().indexOf(day), ph = phaseFor(day);
  const ms = S.data.milestones.filter((m) => m.date === day);
  const run = S.sum.runs.find((r) => day >= r.start && day <= r.end);
  const slot = S.data.workshops.slots[day];
  openSheet(`<h3>Day ${i + 1} · ${dayName(day)}</h3>
    <div class="row">${ph ? `<span class="chip ${ph.color}">Phase ${CONFIG.phases.indexOf(ph) + 1}: ${esc(ph.name)}</span>` : '<span class="chip sky">Between phases</span>'}
      <span class="chip">${day < t ? 'stitched ✓' : day === t ? 'today 🪡' : `in ${diffDays(day, t)} days`}</span></div>
    ${run ? `<div class="tile"><b>🧶 ${esc(run.name)} running</b><span class="small muted" style="font-weight:700">Day ${diffDays(day, run.start) + 1} of ${run.total} · pace pin ${paceTarget(run, day)} sales by end of day</span></div>` : ''}
    ${restTile(day)}
    ${slot ? `<div class="tile"><b>🪡 Workshop</b><span class="small muted" style="font-weight:700">${slot.headcount || 0} / ${CONFIG.workshops.seatsPerTable} seats · ${slot.status}</span></div>` : ''}
    ${ms.length ? `<div class="section-title">Goals due this week</div><div class="ms-list">${ms.map((m) => msRow(m, t)).join('')}</div>` : ''}`);
}
function msSheet(m) {
  const t = today(), cur = m ? (m.date ? goalWeekOf(m.date).n : '') : goalWeekOf(t).n;
  const custom = m?.date && !goalWeeks().some((w) => w.end === m.date) ? m.date : null; // e.g. the Day 100 date
  openSheet(`<h3>${m ? '✏️ Edit goal' : '🌸 New goal'}</h3>
    <form id="msForm" class="dlg-inner" style="padding:0">
      <label class="field">Title<input name="title" required maxlength="160" value="${esc(m?.title || '')}"></label>
      <label class="field">Week<select name="date">
        ${custom ? `<option value="${custom}" selected>Keep: ${dayName(custom)}</option>` : ''}
        ${goalWeeks().map((w) => `<option value="${w.end}" ${!custom && w.n === cur ? 'selected' : ''}>Week ${w.n} · ${w.label}${w.end < t ? ' (past)' : w.n === goalWeekOf(t).n ? ' (this week)' : ''}</option>`).join('')}
        <option value="" ${!custom && cur === '' ? 'selected' : ''}>📌 Not scheduled yet</option></select></label>
      <label class="field">Note (optional)<input name="note" maxlength="160" value="${esc(m?.note || '')}"></label>
      <div class="row"><button class="btn pink" type="submit">Save</button><button class="btn" type="button" data-close>Cancel</button></div>
    </form>`);
  $('#msForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const patch = { title: f.get('title'), date: f.get('date') || null, note: f.get('note') };
    closeSheet();
    send(m ? [{ op: 'milestone', id: m.id, patch }] : [{ op: 'milestone_add', milestone: patch }]);
  });
}
async function makeOwnSheet() {
  openSheet(`<h3>🦋 Make a tracker like this</h3><p class="muted small" style="margin:0">Copy this prompt and paste it into Claude (or send it to a friend). Swap the [brackets] for your own goals.</p>
    <textarea class="prompt-box" id="promptBox" readonly>Loading…</textarea><div class="row"><button class="btn pink" type="button" id="copyPrompt">📋 Copy prompt</button></div>`);
  try {
    $('#promptBox').value = await (await fetch('PROMPT.md')).text();
  } catch { $('#promptBox').value = 'Could not load PROMPT.md'; }
  $('#copyPrompt').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#promptBox').value); toast('📋 Copied!'); }
    catch { $('#promptBox').select(); toast('Select all and copy'); }
  });
}
function xpSheet() {
  const s = S.sum;
  const labels = { 'Full bottles': 'Full spools' };
  openSheet(`<h3>⭐ ${num(s.xp)} XP · Lv ${s.level + 1} ${esc(s.levelName)}</h3>
    <div class="breakdown">${Object.entries(s.breakdown).map(([k, val]) => `<div><span>${labels[k] || k}</span><span>${num(val)}</span></div>`).join('')}</div>
    <div class="section-title">Levels</div>
    <div class="row">${CONFIG.levels.map((l, i) => `<span class="chip ${i === s.level ? 'pink' : i < s.level ? 'mint' : ''}">${i + 1}. ${l.name} · ${num(l.xp)}</span>`).join('')}</div>`);
}

// -------------------------------------------------------------- events ---
document.addEventListener('click', (e) => {
  const el = e.target.closest('button, [data-stone], a');
  if (!el) return;
  const ds = el.dataset;
  if ('close' in ds) return closeSheet();
  if ('closeLevel' in ds) { $('#levelUp').hidden = true; return; }
  if (ds.add) return send([{ op: 'add', path: ds.add, value: Number(ds.step) }], e, ds.fx);
  if (ds.msToggle) {
    const m = S.data.milestones.find((x) => x.id === ds.msToggle);
    if (!m) return;
    send([{ op: 'milestone', id: m.id, patch: { done: !m.done } }], e);
    if (dlg.open && m.date) setTimeout(() => stoneSheet(m.date), 0);
    return;
  }
  if (ds.msEdit) return msSheet(S.data.milestones.find((x) => x.id === ds.msEdit));
  if ('msNew' in ds) return msSheet(null);
  if (ds.msDel) {
    const m = S.data.milestones.find((x) => x.id === ds.msDel);
    if (m && confirm(`Delete "${m.title}"?`)) send([{ op: 'milestone_delete', id: m.id }], e);
    return;
  }
  if (ds.restPlan || ds.restReset) {
    if (!S.editing) return;
    const day = ds.restPlan || ds.restReset;
    send([ds.restReset ? { op: 'unset', path: `restPlan.${day}` } : { op: 'set', path: `restPlan.${day}`, value: ds.on === '1' }], e);
    setTimeout(() => stoneSheet(day), 0);
    return;
  }
  if (ds.rest) {
    if (!S.editing) return;
    const on = !S.data.rest[ds.rest];
    send([{ op: 'set', path: `rest.${ds.rest}`, value: on }], e);
    if (on && !reduced()) setTimeout(() => document.querySelector(`[data-rest="${ds.rest}"]`)?.classList.add('pop'), 0);
    return;
  }
  if (ds.stone) return stoneSheet(ds.stone);
  if ('jumpToday' in ds) return $('#todayStone')?.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
  if ('makeOwn' in ds) return makeOwnSheet();
  if (el.id === 'lockBtn') return S.editing ? (lock(), toast('🔒 Locked')) : askPass();
  if (el.id === 'xpChip') return xpSheet();
  if (el.id === 'themeBtn') {
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    store.set('sw_theme', document.documentElement.dataset.theme);
  }
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-stone]')) { e.preventDefault(); stoneSheet(e.target.dataset.stone); }
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (!el.dataset?.set) return;
  const path = el.dataset.set;
  let value;
  if (el.tagName === 'SELECT') value = el.value;
  else if (el.value === '' && path.endsWith('.budget')) value = null;
  else value = Math.max(0, Number(el.value) || 0);
  el.blur();
  send([{ op: 'set', path, value }], e);
});
document.addEventListener('focusout', () => {
  setTimeout(() => { if (S.renderLater) { S.renderLater = false; render(); } }, 0);
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.pending) load(true); });
setInterval(() => { if (!document.hidden && !S.pending) load(true); }, 5 * 60 * 1000);

// ---------------------------------------------------------------- start ---
(function init() {
  const th = store.get('sw_theme');
  if (th) document.documentElement.dataset.theme = th;
  $('#logoSlot').innerHTML = logoHoop(40);
  $('#bgDeco').innerHTML = backgroundDeco();
  if (S.pass) S.editing = true; // re-verified on the first save
  load();
})();
