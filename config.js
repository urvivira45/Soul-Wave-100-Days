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
      { from: '2026-11-30', target: 1 },
      { from: '2026-12-07', target: 3 },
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

  // ---- Milestones (starting list; editable in the app) --------------------
  milestones: [
    { id: 'm1',  title: 'Creator messages out, Wave 1 (35 creators)', date: '2026-12-04' },
    { id: 'm2',  title: 'Jan & Feb workshop venues booked',          date: '2026-12-05' },
    { id: 'm3',  title: 'LinkedIn system set up',                    date: '2026-12-06' },
    { id: 'm4',  title: 'Creator kits shipped, Wave 1',              date: '2026-12-07' },
    { id: 'm5',  title: 'Corporate workshop page live on website',   date: '2026-12-09', note: '48 hours after kits ship' },
    { id: 'm6',  title: 'Personal brand strategy done',              date: '2026-12-13' },
    { id: 'm7',  title: 'Corporate outreach started',                date: '2026-12-14' },
    { id: 'm8',  title: 'Editor hired',                              date: '2026-12-15' },
    { id: 'm9',  title: 'First personal brand batch recorded',       date: '2026-12-18' },
    { id: 'm10', title: 'Jan workshop seats on sale',                date: '2026-12-20' },
    { id: 'm11', title: 'Human account first post',                  date: '2026-12-21' },
    { id: 'm12', title: 'Run 1 hits 200',                            date: '2026-12-29' },
    { id: 'm13', title: 'New Punch Needle kit (tote or toy) ready for Run 2', date: '2027-01-01' },
    { id: 'm14', title: 'Creator Wave 2 (35 creators) out for the new kit', date: '2027-01-07', note: 'early Jan' },
    { id: 'm15', title: 'Run 2 hits 200',                            date: '2027-01-21' },
    { id: 'm16', title: '5 workshop types live',                     date: '2027-01-31' },
    { id: 'm17', title: '300 total sales: GST & company registration', date: null },
    { id: 'm18', title: 'Cross stitch human account started',        date: null, note: 'only after both runs hit 200' },
    { id: 'm19', title: 'Cross stitch kit launch plan ready',        date: null },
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
    version: 1,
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
