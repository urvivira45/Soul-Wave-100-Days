Build me a gamified [100]-day challenge tracker as a website for my brand, [BRAND NAME] ([what you sell], [city]). Deploy it on Vercel with a public link. Data must persist in a real database (Supabase free tier) so nothing resets when I come back days later. Anyone with the link can VIEW; only I can EDIT, protected by a simple passcode stored as an environment variable. Make it mobile-first, because I'll update it from my phone daily. Keep everything specific to my brand in ONE config file so it can be reused for someone else.

## Feel
An embroidery and punch-needle craft game, not a spreadsheet, in the brand's own vibe. Linen-fabric background, cards that look like stitched fabric patches (dashed running-stitch edges), and craft objects everywhere: sewing buttons, wooden embroidery hoops, a punch needle, yarn balls, thread spools and cones, scissors, a thread cutter, pincushions, cross-stitch. Whimsy on top: butterflies, flowers, rainbows. Bright but soft pastels ([brand colours]). Rounded friendly fonts (Fredoka for headings, Nunito for text, the brand's serif for the wordmark). Playful animations when I add something (craft confetti made of buttons, flowers and thread snips, a yarn ball dropping into a jar, a stitched rainbow with butterflies). Respect prefers-reduced-motion. Light and dark mode.

## Main screen: the stitch path
A winding stitched path of [100] sewing buttons (one per day) from [START DATE] (Day 1) to [END DATE] (Day [100]). Today's button glows with a punch needle above it. Past buttons fill with colour and get stitched, and a rainbow yarn follows the path to today. Milestones sit on the path as little embroidery hoops; finished ones bloom with a flower and a rainbow. Phase signposts are fabric labels on the path:
- Phase 1, [name]: [dates]
- Phase 2, [name]: [dates]
- Phase 3, [name]: [dates]
- Phase 4, [name]: [dates]
Top bar: brand logo, Day X of [100], total XP, level with a fun name ([8 level names]), and a level-up animation.

## Quests, in priority order (show the order clearly; when a week goes badly, drop from the bottom)
1. [MAIN SALES QUEST]
 - [Run/campaign 1: dates, budget, goal, stretch goal]
 - [Run/campaign 2: dates, goal, stretch goal, budget editable]
 - For each run I enter sales and spend. Show each run as a glass jar with a gingham cloth lid, filling with yarn balls (one per sale), a ribbon at the goal, a star at the stretch.
 - CAC = spend / sales. Badges: [≤ ₹X "Profitable", ≤ ₹Y "Green, scale", ₹Y–Z "Amber, hold", above ₹Z "Red"]. Show on pace / behind with a pace pin: a straight line to the goal, or weekly cumulative targets if I give them (e.g. [20 by DATE, 70 by DATE…], moving daily in between). Don't show "behind" before day 3 of a run.
 - [Optional checkpoint banner, e.g. when spend passes ₹N]
 - Total sales counter toward [N] ([what it unlocks]).
2. [EVENTS / WORKSHOPS]: [dates]. Each slot is an embroidery-hoop table with [12] button seats; I enter headcount, buttons fill with colour, the hoop blooms with flowers at [10]+. A slot can be marked cancelled. [Days off.]
3. [AUDIENCE]: follower count, goal [N] by the last day, shown as an embroidered flower that grows taller, with a butterfly at the goal line. Weekly posts counter.
4. [OUTREACH]: a weekly thread spool (target [N] a week). Tapping + winds one coloured band of thread; a full spool sparkles, a butterfly lands on it, and it gives bonus XP. Tap − to undo. [Daily outreach messages and bookings counters.]
5. [CONTENT]: weekly thread spools, target [N] a week.
BONUS: One rest day a week [e.g. Sundays, or Sundays until a date then Mondays]; collecting it fills a pincushion heart and gives XP. I can move single rest days in the app.

## Weekly goals (embroidery hoops on the path, +50 XP when ticked, red if the week ends and it's not done)
Goals belong to a week, not a day. Weeks: [first block, e.g. 1–12 Dec], then Monday–Saturday.
- Week 1 ([dates]): [goal], [goal], [goal (by DATE)]
- Week 2 ([dates]): [goal], [goal]
- Not scheduled yet: [goal], [goal]
- Final boss: Day [100] showcase: [END DATE]
Let me add, tick, delete and move goals to another week from the app.

## XP
[Sale 10, seat 5, post 15, blog 15, outreach message 2, booking 100, every 100 followers 10, milestone 50, full weekly spool +25, rest day 10.]

## Other
- A "Today" card at the top: this week's open goals (plus any overdue), and this week's spools still to wind.
- Use real dates in [Asia/Kolkata] time.
- Simple edit mode: unlock with the passcode, then +/− buttons and number inputs everywhere. Every change saves to the database instantly.
- An API route (passcode protected) so my AI agents can push sales and spend.
- A "Make a tracker like this" button that shows this prompt so others can copy it.
- Clean code, a README with setup steps, and walk me through creating the Supabase project, pushing to GitHub and deploying to Vercel step by step, since I'm not a developer.

---
Shortcut: if you have the Soul Wave tracker code, you don't need to rebuild it. Copy the project, edit `config.js` (brand, dates, phases, goals, milestones, XP; quest card titles are in `app.js` if yours differ), and follow the README to deploy your own copy with your own Supabase database and passcode.
