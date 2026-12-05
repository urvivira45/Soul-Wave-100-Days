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

  phases: [
    { id: 'p1', name: 'Launch & systems',  short: 'Launch',  start: '2026-12-01', end: '2026-12-13', color: 'pink' },
    { id: 'p2', name: 'Scale & audience',  short: 'Scale',   start: '2026-12-14', end: '2026-12-29', color: 'marigold' },
    { id: 'p3', name: 'Second proof',      short: 'Proof',   start: '2027-01-02', end: '2027-01-21', color: 'teal' },
    { id: 'p4', name: "Show it's steady",  short: 'Steady',  start: '2027-01-22', end: '2027-03-10', color: 'lilac' },
  ],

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
    runs: [
      { id: 'run1', name: 'Run 1', subtitle: 'Hoops only', start: '2026-12-03', end: '2026-12-29', goal: 200, stretch: 250, defaultBudget: 75000,
        // Vidur's weekly ramp: cumulative sales by each date (the pace pin moves daily between them).
        // Leave "ramp" out of a run to use a straight line to the goal instead.
        ramp: [
          { by: '2026-12-09', target: 20 },
          { by: '2026-12-16', target: 70 },
          { by: '2026-12-23', target: 155 },
          { by: '2026-12-29', target: 200 },
        ] },
      { id: 'run2', name: 'Run 2', subtitle: 'Hero: new Punch Needle kit (tote or toy)', start: '2027-01-02', end: '2027-01-21', goal: 200, stretch: 250, defaultBudget: null },
    ],
    behindFromDay: 3, // don't show "Behind" before this day of a run
    totalGoal: 300,
    totalGoalLabel: 'unlocks GST & company registration',
    // CAC = spend / sales, all incl. GST
    cacBands: [
      { max: 300,      label: 'Profitable',  tone: 'mint',   emoji: '💚', note: 'goal' },
      { max: 380,      label: 'Green, scale', tone: 'teal',  emoji: '🟢' },
      { max: 430,      label: 'Amber, hold',  tone: 'marigold', emoji: '🟠' },
      { max: Infinity, label: 'Red',          tone: 'red',   emoji: '🔴' },
    ],
    checkpoint: { run: 'run1', spendOver: 10000, text: 'Checkpoint: re-plan the path to 200 with the remaining budget' },
  },

  // ---- Quest 2: WORKSHOPS --------------------------------------------------
  workshops: {
    seatsPerTable: 12,
    glowAt: 10,
    typesGoal: 5,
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
    startsPosting: '2026-12-21',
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
  corporate: { messagingStarts: '2026-12-14' },

  // ---- Quest 5: SEO BLOGS --------------------------------------------------
  blogs: {
    targets: [{ from: '2026-12-07', target: 2 }],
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
    { id: 'w1a', title: 'Ads live & running',                       date: '2026-12-12' },
    { id: 'w1b', title: 'Influencer messages out',                  date: '2026-12-12', note: 'by 7 Dec' },
    { id: 'w1c', title: 'Influencer kits shipped',                  date: '2026-12-12', note: 'by 12 Dec' },
    { id: 'w1d', title: 'Corporate workshop page live',             date: '2026-12-12' },
    { id: 'w1e', title: 'LinkedIn system set up',                   date: '2026-12-12' },
    { id: 'w1f', title: 'SEO / AEO / GEO system set up',            date: '2026-12-12' },
    { id: 'w1g', title: 'Personal brand strategy done (1st run)',   date: '2026-12-12' },
    { id: 'w1h', title: 'Workshop venue list ready',                date: '2026-12-12', note: 'by 10 Dec' },
    // Week 2 · 14–19 Dec
    { id: 'w2a', title: 'Editor hired',                             date: '2026-12-19' },
    { id: 'w2b', title: 'Personal brand: 15-day batch recorded',    date: '2026-12-19' },
    { id: 'w2c', title: 'Jan workshop venues finalised & booked',   date: '2026-12-19', note: 'by 20 Dec' },
    { id: 'w2d', title: 'Workshop ads created',                     date: '2026-12-19' },
    // Week 3 · 21–26 Dec
    { id: 'w3a', title: 'Human account posts start',                date: '2026-12-26' },
    { id: 'w3b', title: 'Personal brand recording in progress',     date: '2026-12-26' },
    { id: 'w3c', title: '2 new workshop artworks explored & finalised', date: '2026-12-26' },
    { id: 'w3d', title: '2 new workshop artworks recorded for ads', date: '2026-12-26' },
    // Week 4 · 28 Dec – 2 Jan
    { id: 'w4a', title: 'Run 1 hits 200 sales',                     date: '2027-01-02' },
    // Not scheduled yet (give them a week in the app when you know)
    { id: 'u1', title: 'Corporate outreach started',                date: null },
    { id: 'u2', title: 'Jan workshop seats on sale',                date: null },
    { id: 'u3', title: 'New Punch Needle kit (tote or toy) ready for Run 2', date: null },
    { id: 'u4', title: 'Creator Wave 2 (35 creators) out for the new kit', date: null },
    { id: 'u5', title: 'Run 2 hits 200',                            date: null },
    { id: 'u6', title: '5 workshop types live',                     date: null },
    { id: 'u7', title: '300 total sales: GST & company registration', date: null },
    { id: 'u8', title: 'Cross stitch human account started',        date: null, note: 'only after both runs hit 200' },
    { id: 'u9', title: 'Cross stitch kit launch plan ready',        date: null },
    // Day 100
    { id: 'm20', title: 'Final boss: Day 100 showcase', date: '2027-03-10', boss: true },
  ],
};

// The fresh, empty data a brand-new tracker starts with.
export function defaultData() {
  const runs = {};
  for (const r of CONFIG.kits.runs) runs[r.id] = { sales: 0, spend: 0, budget: r.defaultBudget };
  const slots = {};
  for (const w of CONFIG.workshops.weekends) {
    if (w.off) continue;
    for (const d of [w.sat, w.sun]) slots[d] = { headcount: 0, status: w.maybe ? 'maybe' : 'open' };
  }
  return {
    version: 2, // 2 = weekly goals
    kits: { runs },
    workshops: { slots, typesLive: 0 },
    human: { followers: 0, posts: {} },
    linkedin: { posts: {} },
    corporate: { messages: {}, bookings: 0 },
    blogs: { posts: {} },
    rest: {},      // rest days collected: { 'YYYY-MM-DD': true }
    restPlan: {},  // in-app changes to the rest schedule: { 'YYYY-MM-DD': true (add) | false (remove) }
    milestones: CONFIG.milestones.map((m) => ({ ...m, done: false, doneAt: null })),
  };
}
