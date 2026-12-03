// =============================================================================
//  Craft art: little SVG drawings used all over the tracker.
//  Buttons, hoops, punch needle, yarn, thread spools & cones, scissors,
//  thread cutter, flowers, butterflies, rainbows. All colours come from CSS
//  variables, so light and dark mode both work.
// =============================================================================
export const v = (name) => `var(--${name})`;
const RAINBOW = ['pink', 'marigold', 'teal', 'sky', 'lilac'];

/** Soul Wave logo hoop: pink hoop, sunny top, sea + wave bottom. */
export function logoHoop(size = 40) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
    <rect x="20" y="1" width="8" height="6" rx="2" style="fill:var(--blush)"/>
    <circle cx="24" cy="26" r="20" style="fill:var(--card)"/>
    <clipPath id="lh"><circle cx="24" cy="26" r="16"/></clipPath>
    <g clip-path="url(#lh)">
      <rect x="0" y="0" width="48" height="27" style="fill:var(--marigold-s)"/>
      <circle cx="24" cy="27" r="11" style="fill:var(--marigold)"/>
      <rect x="0" y="27" width="48" height="22" style="fill:var(--teal-s)"/>
      <path d="M8 34 q6 -6 12 0 t12 0 t12 0" fill="none" style="stroke:var(--sky)" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M4 39 q6 -5 12 0 t12 0 t12 0" fill="none" style="stroke:var(--teal)" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <circle cx="24" cy="26" r="18" fill="none" style="stroke:var(--blush)" stroke-width="3.5"/>
  </svg>`;
}

/** A sewing button. `stitched` draws thread through the holes. */
export function button(cx, cy, r, { fill, rim = 'rgba(255,255,255,.55)', stitched = false, thread = '#fff', holes = 2, dashed = false } = {}) {
  const hy = cy - r * 0.42, hx = r * 0.22, hr = Math.max(1.6, r * 0.095);
  const holesSvg = holes === 4
    ? [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${cx + a * r * .22}" cy="${cy + b * r * .22}" r="${hr}" fill="rgba(0,0,0,.2)"/>`).join('')
    : `<circle cx="${cx - hx}" cy="${hy}" r="${hr}" fill="rgba(0,0,0,.2)"/><circle cx="${cx + hx}" cy="${hy}" r="${hr}" fill="rgba(0,0,0,.2)"/>`;
  const stitch = !stitched ? '' : holes === 4
    ? `<path d="M${cx - r * .22} ${cy - r * .22} L${cx + r * .22} ${cy + r * .22} M${cx + r * .22} ${cy - r * .22} L${cx - r * .22} ${cy + r * .22}" style="stroke:${thread}" stroke-width="${r * .12}" stroke-linecap="round"/>`
    : `<line x1="${cx - hx}" y1="${hy}" x2="${cx + hx}" y2="${hy}" style="stroke:${thread}" stroke-width="${hr * 1.3}" stroke-linecap="round"/>`;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:${fill}" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.78}" fill="none" style="stroke:${rim}" stroke-width="${Math.max(1.2, r * .07)}" ${dashed ? `stroke-dasharray="${r * .2} ${r * .14}"` : ''}/>
    ${holesSvg}${stitch}`;
}

/** Five-petal embroidered flower. */
export function flower(cx, cy, r, petal = 'pink', centre = 'marigold') {
  let p = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    p += `<ellipse cx="${(cx + Math.cos(a) * r * .55).toFixed(1)}" cy="${(cy + Math.sin(a) * r * .55).toFixed(1)}" rx="${r * .42}" ry="${r * .3}" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${(cx + Math.cos(a) * r * .55).toFixed(1)} ${(cy + Math.sin(a) * r * .55).toFixed(1)})" style="fill:${v(petal)}"/>`;
  }
  return `${p}<circle cx="${cx}" cy="${cy}" r="${r * .26}" style="fill:${v(centre)}"/>`;
}

/** Butterfly (like the Butterfly Bloom kit). `flap` animates the wings. */
export function butterfly(cx, cy, s = 1, { wing = 'lilac', wing2 = 'pink', flap = true } = {}) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <g class="${flap ? 'wings' : ''}">
      <path d="M0 0 C -6 -14 -20 -14 -18 -3 C -17 3 -8 4 0 0 Z" style="fill:${v(wing)}" stroke="rgba(40,40,80,.55)" stroke-width="1.4"/>
      <path d="M0 0 C 6 -14 20 -14 18 -3 C 17 3 8 4 0 0 Z" style="fill:${v(wing)}" stroke="rgba(40,40,80,.55)" stroke-width="1.4"/>
      <path d="M0 1 C -4 4 -13 12 -9 14 C -5 15 -2 8 0 1 Z" style="fill:${v(wing2)}" stroke="rgba(40,40,80,.55)" stroke-width="1.2"/>
      <path d="M0 1 C 4 4 13 12 9 14 C 5 15 2 8 0 1 Z" style="fill:${v(wing2)}" stroke="rgba(40,40,80,.55)" stroke-width="1.2"/>
    </g>
    <ellipse cx="0" cy="3" rx="1.8" ry="7" fill="#5a3b4a"/>
    <path d="M-1 -4 q-3 -6 -6 -7 M1 -4 q3 -6 6 -7" fill="none" stroke="#5a3b4a" stroke-width="1" stroke-linecap="round"/>
  </g>`;
}

/** Small embroidery hoop used for milestones. state: closed | open | late | boss */
export function milestoneHoop(x, y, state, s = 1) {
  const ring = state === 'late' ? 'red' : state === 'boss' ? 'marigold' : 'wood';
  const inner = state === 'open'
    ? `${flower(0, 1, 8, 'pink', 'marigold')}`
    : `<circle cx="0" cy="1" r="6" fill="none" style="stroke:var(--muted)" stroke-width="1.3" stroke-dasharray="2 2.4"/>`;
  const rainbow = state === 'open'
    ? `<g class="rainbow">${RAINBOW.map((c, i) => `<path d="M ${-19 + i * 3} -9 A ${19 - i * 3} ${19 - i * 3} 0 0 1 ${19 - i * 3} -9" fill="none" style="stroke:${v(c)}" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`
    : '';
  const extra = state === 'boss' ? `<path d="M0 -26 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1z" style="fill:var(--marigold)" stroke="rgba(0,0,0,.15)"/>` : '';
  return `<g class="ms-hoop ${state}" transform="translate(${x} ${y}) scale(${s})">
    ${rainbow}
    <rect x="-3.5" y="-15.5" width="7" height="5" rx="1.5" style="fill:var(--muted)" opacity=".7"/>
    <circle cx="0" cy="1" r="12" style="fill:var(--linen)"/>
    ${inner}
    <circle cx="0" cy="1" r="12" fill="none" style="stroke:${v(ring)}" stroke-width="3.6"/>
    ${extra}
  </g>`;
}

/** Punch needle (yellow body, purple grip), like the one in every kit. */
export function punchNeedle(x, y, s = 1, rot = -35) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <line x1="0" y1="20" x2="0" y2="36" stroke="#9aa0ad" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M-4 14 L4 14 L1.5 22 L-1.5 22 Z" style="fill:var(--marigold)"/>
    <rect x="-5" y="-4" width="10" height="19" rx="5" style="fill:var(--lilac)"/>
    <rect x="-4.5" y="-28" width="9" height="25" rx="3" style="fill:var(--marigold)"/>
    <rect x="-5.5" y="-32" width="11" height="7" rx="2.5" style="fill:var(--marigold)" stroke="rgba(0,0,0,.12)"/>
  </g>`;
}

/** A yarn ball for jars. */
export function yarnBall(cx, cy, r, color, cls = '', style = '') {
  return `<g class="${cls}" style="${style}"><circle cx="${cx}" cy="${cy}" r="${r}" style="fill:${color}"/>
    <path d="M${cx - r * .7} ${cy - r * .2} q${r * .7} ${r * .7} ${r * 1.4} 0 M${cx - r * .5} ${cy + r * .45} q${r * .5} -${r * .9} ${r * 1.1} -${r * .9}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="${r * .18}" stroke-linecap="round"/></g>`;
}

/** Thread cone ("cheese") for workshop types. */
export function threadCone(color, on) {
  const body = on ? v(color) : 'var(--card)';
  return `<svg viewBox="0 0 40 56" aria-hidden="true">
    <path d="M12 6 L28 6 L34 46 L6 46 Z" style="fill:${body};stroke:${on ? 'rgba(0,0,0,.15)' : 'var(--muted)'}" stroke-width="1.5" ${on ? '' : 'stroke-dasharray="3 3"'}/>
    ${on ? [14, 22, 30, 38].map((yy) => `<path d="M${10 + (yy - 6) * .1} ${yy} L${30 - (yy - 6) * .1 + 2} ${yy - 3}" stroke="rgba(255,255,255,.5)" stroke-width="1.4"/>`).join('') : ''}
    <rect x="4" y="46" width="32" height="7" rx="3" style="fill:var(--wood)"/>
    <rect x="15" y="2" width="10" height="5" rx="2" style="fill:var(--wood)"/>
  </svg>`;
}

/** Scissors (pink handles, like the ones on the kit photos). */
export function scissors(size = 34, rot = 0) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" style="transform:rotate(${rot}deg)">
    <path d="M22 22 L46 8" stroke="#b8bcc8" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M22 26 L46 40" stroke="#c9ccd6" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="23" cy="24" r="2" fill="#8a8f9c"/>
    <circle cx="11" cy="14" r="7" fill="none" style="stroke:var(--pink)" stroke-width="4.5"/>
    <circle cx="11" cy="34" r="7" fill="none" style="stroke:var(--pink)" stroke-width="4.5"/>
  </svg>`;
}

/** Round pendant thread cutter. */
export function threadCutter(size = 28) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="22" r="14" style="fill:var(--teal-s);stroke:var(--teal)" stroke-width="3"/>
    <circle cx="20" cy="22" r="5" style="fill:var(--card)"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3; return `<path d="M${20 + Math.cos(a) * 9} ${22 + Math.sin(a) * 9} l${Math.cos(a + .5) * 3} ${Math.sin(a + .5) * 3}" style="stroke:var(--teal)" stroke-width="2"/>`; }).join('')}
    <rect x="17" y="3" width="6" height="6" rx="3" fill="none" style="stroke:var(--teal)" stroke-width="2.5"/>
  </svg>`;
}

/** Heart pincushion for rest days. */
export function pincushion(on) {
  return `<svg viewBox="0 0 40 40" aria-hidden="true">
    ${on ? `<line x1="14" y1="16" x2="10" y2="4" stroke="#9aa0ad" stroke-width="1.6"/><circle cx="10" cy="4" r="2.6" style="fill:var(--sky)"/>
    <line x1="25" y1="15" x2="30" y2="3" stroke="#9aa0ad" stroke-width="1.6"/><circle cx="30" cy="3" r="2.6" style="fill:var(--marigold)"/>` : ''}
    <path d="M20 36 C 6 27 3 19 6 13 C 9 7 17 8 20 14 C 23 8 31 7 34 13 C 37 19 34 27 20 36 Z"
      style="fill:${on ? 'var(--pink)' : 'var(--card)'};stroke:${on ? 'rgba(0,0,0,.12)' : 'var(--muted)'}" stroke-width="1.6" ${on ? '' : 'stroke-dasharray="3 3"'}/>
    <path d="M20 31 C 10 25 8 19 10 15.5" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.4" stroke-dasharray="2.5 2.5"/>
  </svg>`;
}

/** Wooden thread spool that winds one coloured band per post. */
export function spool({ count, target, colors, freshFrom = Infinity }) {
  const slots = Math.min(8, Math.max(target, count, 1));
  const top = 13, bottom = 89, h = (bottom - top) / slots;
  let bands = '';
  for (let i = 0; i < slots; i++) {
    const y = bottom - (i + 1) * h;
    if (i < count) {
      const c = colors[i % colors.length];
      bands += `<g class="${i >= freshFrom ? 'band-new' : ''}" style="${i >= freshFrom ? `animation-delay:${(i - freshFrom) * 90}ms` : ''}">
        <rect x="15" y="${y + .6}" width="30" height="${h - 1.2}" rx="2" style="fill:${v(c)}"/>
        ${Array.from({ length: Math.max(1, Math.floor(h / 4)) }, (_, k) => `<line x1="15" x2="45" y1="${y + 2.5 + k * 4}" y2="${y + 1 + k * 4}" stroke="rgba(255,255,255,.45)" stroke-width="1"/>`).join('')}
      </g>`;
    } else {
      bands += `<rect x="16" y="${y + 1}" width="28" height="${h - 2}" rx="2" fill="none" style="stroke:var(--muted)" stroke-width="1.2" stroke-dasharray="3 3" opacity=".7"/>`;
    }
  }
  return `<svg viewBox="0 0 60 104" aria-hidden="true">
    <rect x="18" y="12" width="24" height="78" style="fill:var(--wood-l)"/>
    ${bands}
    <rect x="6" y="4" width="48" height="10" rx="4" style="fill:var(--wood)"/>
    <rect x="6" y="88" width="48" height="10" rx="4" style="fill:var(--wood)"/>
    <ellipse cx="30" cy="9" rx="5" ry="2" fill="rgba(0,0,0,.18)"/>
    <g class="spark"><path d="M52 18 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" style="fill:var(--marigold)"/></g>
    <g class="spark" style="animation-delay:.5s"><path d="M6 40 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" style="fill:var(--pink)"/></g>
  </svg>`;
}

/** Floating background decoration: butterflies, flowers, buttons, a hoop. */
export function backgroundDeco() {
  const items = [
    `<svg style="top:12%;left:-14px;width:90px" viewBox="-30 -30 60 60">${butterfly(0, 0, 1.4, { wing: 'lilac', wing2: 'pink' })}</svg>`,
    `<svg style="top:38%;right:-10px;width:80px" viewBox="-30 -30 60 60">${butterfly(0, 0, 1.3, { wing: 'sky', wing2: 'marigold' })}</svg>`,
    `<svg style="bottom:16%;left:4px;width:70px" viewBox="-20 -20 40 40">${flower(0, 0, 16, 'pink', 'marigold')}</svg>`,
    `<svg style="top:64%;right:12px;width:56px" viewBox="-20 -20 40 40">${flower(0, 0, 16, 'lilac', 'marigold')}</svg>`,
    `<svg style="top:24%;right:22px;width:34px" viewBox="-20 -20 40 40">${button(0, 0, 16, { fill: 'var(--teal-s)', holes: 4 })}</svg>`,
    `<svg style="bottom:6%;right:30%;width:30px" viewBox="-20 -20 40 40">${button(0, 0, 16, { fill: 'var(--marigold-s)', holes: 4 })}</svg>`,
    `<svg style="top:84%;left:30%;width:46px" viewBox="-30 -30 60 60">${butterfly(0, 0, 1.2, { wing: 'pink', wing2: 'teal' })}</svg>`,
  ];
  return items.join('');
}
