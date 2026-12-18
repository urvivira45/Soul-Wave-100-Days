# 🤖 Agent API: let Claude (or any agent) update the tracker

Your tracker has two web addresses an agent can use.
Replace `YOUR-SITE.vercel.app` with your real Vercel link, and `YOUR_PASSCODE` with your edit passcode.

| What | Address | Passcode? |
|---|---|---|
| Read everything | `GET https://YOUR-SITE.vercel.app/api/state` | No |
| Change numbers | `POST https://YOUR-SITE.vercel.app/api/update` | Yes |

Send the passcode as a header: `Authorization: Bearer YOUR_PASSCODE`.
Every change is saved in the database right away and shows on the website.

---

## Two easy kinds of update

- **`add`**: adds to what's already there (use a negative number to take away). Best for orders and posts.
- **`set`**: replaces the number. Best for follower counts or fixing a mistake.

### Add 5 kit orders to Run 1
```bash
curl -X POST https://YOUR-SITE.vercel.app/api/update \
  -H "Authorization: Bearer YOUR_PASSCODE" \
  -H "Content-Type: application/json" \
  -d '{"add": {"kits.runs.run1.sales": 5}}'
```

### Set the exact total (if your agent reads it from Razorpay)
```bash
curl -X POST https://YOUR-SITE.vercel.app/api/update \
  -H "Authorization: Bearer YOUR_PASSCODE" \
  -H "Content-Type: application/json" \
  -d '{"set": {"kits.runs.run1.sales": 42}}'
```

### Set followers
```bash
-d '{"set": {"human.followers": 1840}}'
```

---

## Everything you can change

`@week` means "this week", `@today` means "today" and `@rest` means "this week's rest day" (India time), so agents don't have to work out dates.
You can also write real dates like `2026-12-14` (weeks always start on a Monday).

| Path | Meaning |
|---|---|
| `kits.runs.run1.sales` / `kits.runs.run2.sales` | **Orders** for the run (the path says `sales`, but it counts orders, not kits). Run 1: 8 Dec–8 Jan, goal 100. Run 2: 12–31 Jan, goal 200 |
| `workshops.slots.2027-01-16.headcount` | Seats sold for that workshop date |
| `workshops.slots.2027-01-16.status` | `open`, `maybe`, `corporate` or `cancelled` (use `set`) |
| `workshops.slots.2027-01-16.workshop` | Which workshop runs in that slot (use `set`). January: `pn-tote`, `cs-diary`. February: `beaded-tapestry`, `rope-art`, `beaded-coaster`, `cs-diary`, `punch-needle` |
| `workshops.live.pn-tote` | A workshop type is live (`true` / `false`, use `set`). Types: `pn-tote` (Punch Needle tote bag), `cs-diary` (Cross stitch diary), `beaded-tapestry`, `rope-art`, `beaded-coaster` |
| `human.followers` | Human account followers |
| `human.posts.@week` | Human account posts this week |
| `linkedin.posts.@week` | LinkedIn posts this week |
| `blogs.posts.@week` | SEO blogs this week |
| `corporate.messages.@today` | Corporates messaged today |
| `corporate.bookings` | Corporate workshops booked |
| `rest.@rest` | This week's rest day collected (`true` / `false`, use `set`), or a date like `rest.2026-12-06`. Rest days are Sundays in December and Mondays from January |
| `restPlan.2027-01-09` | Move the rest schedule: `true` makes that day a rest day, `false` removes it. Use `unset` to go back to the usual day |

## Weekly goals (milestones)

Goals belong to a week. Week 1 is 1–12 Dec, week 2 is 14–19 Dec, then every week runs Monday–Saturday (week 14 is 8–10 Mar).
Use `"week": 3` to put a goal in week 3, or `"week": null` for "not scheduled yet". Send a list of `ops`:

```json
{ "ops": [
  { "op": "milestone", "id": "w1b", "patch": { "done": true } },
  { "op": "milestone", "id": "u3", "patch": { "week": 5 } },
  { "op": "milestone_add", "milestone": { "title": "Press feature live", "week": 8, "note": "by 3 Feb" } },
  { "op": "milestone_delete", "id": "u9" }
]}
```

Goal ids (`w1a`, `w2c`, `u3`, …) are listed in `GET /api/state` under `data.milestones`. A goal's `date` is the last day of its week.

## What comes back

```json
{ "ok": true, "summary": { "xp": 1240, "levelName": "Steady Hands", "kitSales": 87, "runs": [ { "id": "run1", "orders": 42, "goal": 100, "expected": 40, "pace": "on", "perDay": 3, "daysLeft": 20, "onPace": true } ] } }
```

`expected` is the pace pin (a straight line from the run's start to its goal on its end date). `perDay` is the orders needed per day, including today, to hit the goal.
`pace` is `on`, `warming` (short, but before day 3 of the run) or `behind`.

Errors come back as `{ "error": "..." }`: 401 means wrong passcode, 400 means the request needs fixing.

---

## A ready instruction to give Claude

> Every evening, get today's Soul Wave kit orders from Razorpay.
> Then POST to `https://YOUR-SITE.vercel.app/api/update` with header `Authorization: Bearer <passcode>` and body
> `{"add": {"kits.runs.run1.sales": <orders today>}}`
> (use `run2` from 12 Jan 2027). Read the reply and tell me the total orders, whether we're on pace, and how many orders a day we need.

Keep the passcode out of shared documents. If it ever leaks, change `EDIT_PASSCODE` in Vercel and redeploy.
