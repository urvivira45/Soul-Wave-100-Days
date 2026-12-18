// ============================================================================
//  CHALLENGE CONFIG
//  Everything specific to Soul Wave lives in this one file.
//  To make this tracker for someone else, copy the project and edit ONLY this.
//  (Dates are YYYY-MM-DD, India time.)
// ============================================================================

export const CONFIG = {
  brand: 'Soul Wave',
  tagline: 'Punch Needle kits & workshops · Mumbai',
  challengeName: '100-Day Challenge',
  timezone: 'Asia/Kolkata',
  startDate: '2026-12-01', // Day 1
  endDate: '2027-03-10',   // Day 100
  weekStartsOn: 'monday',

  levels: [
    { name: 'First Loop',    xp: 0 },
    { name: 'Threaded',      xp: 250 },
    { name: 'Steady Hands',  xp: 750 },
    { name: 'Pattern Maker', xp: 1500 },
    { name: 'Hoop Master',   xp: 2500 },
    { name: 'Studio',        xp: 4000 },
    { name: 'Brand',         xp: 6000 },
    { name: 'Legend',        xp: 8500 },
  ],

  xp: {
    kitSale: 10,
    workshopSeat: 5,
    linkedinPost: 15,
    blog: 15,
    corporateMessage: 2,
    corporateBooking: 100,
    per100Followers: 10,
    milestone: 50,
    fullBottleBonus: 25,
    restDay: 10,
  },

  // ---- Quest 1: KITS -------------------------------------------------------
  kits: {
    // Count ORDERS (not kits). Pace pin = straight line from a run's start to its end date.
    runs: [
      { id: 'run1', name: 'Run 1', start: '2026-12-08', end: '2027-01-08', goal: 100 },
      { id: 'run2', name: 'Run 2', start: '2027-01-12', end: '2027-01-31', goal: 200 },
    ],
    behindFromDay: 3, // don't show "Behind" before this day of a run
    totalGoal: 300,
    totalGoalLabel: 'unlocks GST & company registration',
  },

  // ---- Quest 2: WORKSHOPS --------------------------------------------------
  workshops: {
    seatsPerTable: 12,
    glowAt: 10,
    // Workshop options you can pick per slot (id: name)
    options: {
      'pn-tote': 'Punch Needle tote bag',
      'cs-diary': 'Cross stitch diary',
      'beaded-tapestry': 'Beaded tapestry',
      'rope-art': 'Rope art',
      'beaded-coaster': 'Beaded coaster',
      'punch-needle': 'Punch Needle',
    },
    // which options each month's slots can choose from
    optionsByMonth: {
      '2027-01': ['pn-tote', 'cs-diary'],
      '2027-02': ['beaded-tapestry', 'rope-art', 'beaded-coaster', 'cs-diary', 'punch-needle'],
    },
    // workshop types to get live (shown by name; tick each one when it's live)
    types: ['pn-tote', 'cs-diary', 'beaded-tapestry', 'rope-art', 'beaded-coaster'],
    weekends: [
      { sat: '2027-01-02', sun: '2027-01-03', off: 'Holiday' },
      { sat: '2027-01-09', sun: '2027-01-10', off: 'Birthday weekend 🎂' },
      { sat: '2027-01-16', sun: '2027-01-17' },
      { sat: '2027-01-23', sun: '2027-01-24', maybe: true },
      { sat: '2027-01-30', sun: '2027-01-31' },
      { sat: '2027-02-06', sun: '2027-02-07' },
      { sat: '2027-02-13', sun: '2027-02-14' },
      { sat: '2027-02-20', sun: '2027-02-21' },
      { sat: '2027-02-27', sun: '2027-02-28' },
      { sat: '2027-03-06', sun: '2027-03-07', off: 'Holiday' },
    ],
  },

  // ---- Quest 3: HUMAN ACCOUNT ---------------------------------------------
  human: {
    startsPosting: '2027-01-01',
    followerGoalLow: 5000,
    followerGoalHigh: 6000,
  },

  // ---- Quest 4: CORPORATE + LINKEDIN --------------------------------------
  linkedin: {
    // weekly targets: the first entry whose week start is <= the week applies
    targets: [
      { from: '2026-12-07', target: 3 }, // posting starts 7 Dec (1–6 Dec is system set-up)
    ],
  },
  corporate: { messagingStarts: '2026-12-21' },

  // ---- Quest 5: SEO BLOGS --------------------------------------------------
  blogs: {
    targets: [{ from: '2026-12-21', target: 2 }], // 2 a week from 21 Dec
  },

  // ---- Bonus: REST DAYS ---------------------------------------------------
  // One rest day a week. Each rule applies from its date onward (0 = Sunday, 1 = Monday … 6 = Saturday).
  // Single days can also be added or removed in the app: edit mode → tap a day on the stitch path.
  rest: {
    rules: [
      { from: '2026-12-01', weekday: 0 }, // December: Sundays
      { from: '2027-01-01', weekday: 1 }, // From January: Mondays (first one Mon 4 Jan)
    ],
  },

  // ---- Weekly goals (milestones) -----------------------------------------
  // Goals belong to a WEEK, not a day. The first block is 1–12 Dec; after that every
  // week runs Monday–Saturday. A goal's "date" is the last day of its week (its deadline).
  // Goals can be added, ticked, moved to another week or deleted in the app (edit mode).
  goalWeeks: { first: { start: '2026-12-01', end: '2026-12-12' }, length: 6 },
  milestones: [
    // Week 1 · 1–12 Dec
    { id: 'w1a', title: 'Ads live & running',                         date: '2026-12-12' },
    { id: 'w1b', title: 'Influencer messages out',                    date: '2026-12-12', note: 'by 7 Dec' },
    { id: 'w1d', title: 'Corporate workshop page live',               date: '2026-12-12' },
    { id: 'w1e', title: 'LinkedIn system set up',                     date: '2026-12-12' },
    // Week 2 · 14–19 Dec
    { id: 'w1f', title: 'SEO / AEO / GEO system set up',              date: '2026-12-19' },
    { id: 'w1g', title: 'Personal brand strategy done',               date: '2026-12-19' },
    { id: 'w1h', title: 'Workshop venue list ready',                  date: '2026-12-19' },
    { id: 'w2c', title: 'Jan workshop venues finalised & booked',     date: '2026-12-19' },
    { id: 'w2e', title: 'Jan venue message finalised',                date: '2026-12-19' },
    { id: 'w2f', title: 'Corporate outreach strategy',                date: '2026-12-19' },
    { id: 'w2g', title: 'Influencer follow-ups done & ~10 deals closed', date: '2026-12-19' },
    // Week 3 · 21–26 Dec
    { id: 'w1c', title: 'Influencer kits shipped',                    date: '2026-12-26', note: '21 Dec' },
    { id: 'w3e', title: 'First 2 blogs live',                         date: '2026-12-26' },
    { id: 'u1',  title: 'Corporate messaging started',                date: '2026-12-26' },
    { id: 'w3f', title: 'Record Punch Needle for human account',      date: '2026-12-26' },
    { id: 'w3g', title: 'Cross stitch on 6 diaries, record 2–3 for ads', date: '2026-12-26' },
    { id: 'w2d', title: 'Workshop ads created',                       date: '2026-12-26' },
    { id: 'w3c', title: '2 new workshop artworks explored & finalised', date: '2026-12-26' },
    { id: 'w3d', title: '1 new workshop artwork recorded for ads',    date: '2026-12-26' },
    // Week 4 · 28 Dec – 2 Jan
    { id: 'w4b', title: 'Human account editing',                      date: '2027-01-02' },
    { id: 'w3a', title: 'Human account posts start',                  date: '2027-01-02', note: '1 Jan' },
    { id: 'u2',  title: 'Jan workshop seats on sale',                 date: '2027-01-02' },
    // Later
    { id: 'w4a', title: 'Run 1 hits 100 orders',                      date: '2027-01-08', note: '8 Jan' },
    { id: 'b1',  title: 'Beaded tapestry kits launch',                date: '2027-01-23', note: 'aim ~20 Jan · before 14 Feb' },
    { id: 'u5',  title: 'Run 2 hits 200 orders',                      date: '2027-01-30', note: '31 Jan' },
    // Not scheduled yet (unlockables; give them a week in the app when you know)
    { id: 'w2a', title: 'Editor hired',                               date: null },
    { id: 'u7',  title: '300 total orders: GST & company registration', date: null },
    { id: 'b2',  title: 'Beaded tapestry kit launch plan ready',      date: null },
    { id: 'u3',  title: 'Punch Needle tote or toy kit',               date: null, note: 'around March' },
    { id: 'u4',  title: 'Creator Wave 2 for the new kit',             date: null },
    { id: 'u8',  title: 'Cross stitch human account started',         date: null, note: 'runs at least a month before kits' },
    { id: 'u9',  title: 'Cross stitch kit launch plan ready',         date: null },
    { id: 'w2b', title: 'Personal brand: 15-day batch recorded',      date: null },
    { id: 'w3b', title: 'Personal brand recording in progress',       date: null },
    // Day 100
    { id: 'm20', title: 'Final boss: Day 100 showcase', date: '2027-03-10', boss: true },
  ],
  // goals removed in the Dec 2026 update (deleted from saved data once)
  removedMilestones: ['u6'],
};

// The fresh, empty data a brand-new tracker starts with.
export function defaultData() {
  const runs = {};
  for (const r of CONFIG.kits.runs) runs[r.id] = { sales: 0 }; // "sales" = orders
  const slots = {};
  for (const w of CONFIG.workshops.weekends) {
    if (w.off) continue;
    for (const d of [w.sat, w.sun]) slots[d] = { headcount: 0, status: w.maybe ? 'maybe' : 'open', workshop: '' };
  }
  return {
    version: 3, // 2 = weekly goals, 3 = orders + named workshops (Dec 2026)
    kits: { runs },
    workshops: { slots, live: {} }, // live: { 'pn-tote': true }
    human: { followers: 0, posts: {} },
    linkedin: { posts: {} },
    corporate: { messages: {}, bookings: 0 },
    blogs: { posts: {} },
    rest: {},      // rest days collected: { 'YYYY-MM-DD': true }
    restPlan: {},  // in-app changes to the rest schedule: { 'YYYY-MM-DD': true (add) | false (remove) }
    milestones: CONFIG.milestones.map((m) => ({ ...m, done: false, doneAt: null })),
  };
}
