# 🧶 Soul Wave · 100-Day Challenge Tracker

A pastel embroidery-themed game tracker for the Soul Wave 100-day challenge (1 Dec 2026 → 10 Mar 2027).

- **Anyone with the link can view.** Only you can edit (passcode).
- **Everything saves to a real database (Supabase)** the moment you tap. Close it, come back in 3 days, it's all there.
- **Your AI agents can update it** through a passcode-protected API (see [AGENT_API.md](AGENT_API.md)).
- **Reusable:** everything Soul Wave-specific lives in [`config.js`](config.js). [`PROMPT.md`](PROMPT.md) is a copy-paste prompt for anyone who wants their own.

Total cost: **₹0**. Supabase, GitHub and Vercel all have free plans.

---

## What's in the folder

| File | What it does |
|---|---|
| `index.html`, `styles.css`, `app.js` | The website you see |
| `art.js` | The craft drawings: buttons, hoops, punch needle, yarn, spools, scissors, butterflies, flowers |
| `config.js` | **Your challenge**: dates, phases, goals, milestones, XP, levels |
| `lib/logic.js` | Maths shared by the site and the API (XP, CAC, pace, levels) |
| `lib/store.js` | Saves to and reads from Supabase |
| `api/state.js` | Public read: `GET /api/state` |
| `api/update.js` | Passcode-protected save, used by the site **and** your agents |
| `api/auth.js` | Checks the passcode when you unlock edit mode |
| `supabase/schema.sql` | Creates the database tables (run once) |
| `dev-server.js` | Lets you try it on your laptop (`npm run dev`) |

---

## Setup, step by step (about 20 minutes)

You'll make 3 free accounts: **Supabase** (the database), **GitHub** (stores the code), **Vercel** (puts it online).
Keep a notes app open. You'll copy 3 things into it: a **Project URL**, a **Secret key**, and your **passcode**.

### Step 1 · Create the database on Supabase

1. Go to **supabase.com** and click **Start your project**. Sign up (signing in with GitHub is easiest, so do Step 2.1 first if you like).
2. Click **New project**.
   - Name: `soul-wave-tracker`
   - Database password: click **Generate a password** and save it in your notes (you won't need it day-to-day).
   - Region: **South Asia (Mumbai)** if it's listed, otherwise **Singapore**.
   - Click **Create new project** and wait 1–2 minutes.
3. In the left sidebar, open **SQL Editor** and click **New query** (or the **+**).
4. Open the file `supabase/schema.sql` from this folder, copy **all** of it, paste it into the editor, and click **Run**.
   You should see "Success. No rows returned". ✅ Your tables now exist.
5. Copy your **Project URL**: click **Connect** at the top of the page (or go to **Project Settings → Data API**).
   It looks like `https://abcdefgh.supabase.co`. Paste it into your notes.
6. Copy your **Secret key**: go to **Project Settings → API Keys**.
   - Under **Secret keys**, copy the key that starts with `sb_secret_…` (click the eye/copy icon). If none exists, click **Create new secret key**.
   - If you only see **Legacy API keys**, copy the **service_role** key instead (not the anon one).
   - Paste it into your notes. ⚠️ **Never share this key.** It's like the master key to your database.
7. Choose your **edit passcode** (e.g. a phrase only you know, 8+ characters) and write it in your notes.

### Step 2 · Put the code on GitHub (with GitHub Desktop, no typing commands)

1. Go to **github.com** and sign up (free).
2. Download **GitHub Desktop** from **desktop.github.com**, install it, open it and sign in with your GitHub account.
3. In GitHub Desktop: **File → Add Local Repository…** → choose this project folder → **Add Repository**.
   (It's already set up as a repository with a first save, called a "commit".)
4. Click the blue **Publish repository** button at the top.
   - Name: `soul-wave-100-days`
   - Keep **"Keep this code private"** ticked ✅ (your website can still be public; this just hides the code).
   - Click **Publish Repository**. Your code is now on GitHub.

### Step 3 · Make it live on Vercel

1. Go to **vercel.com** → **Sign Up** → choose **Hobby** (free) → **Continue with GitHub**.
2. Click **Add New… → Project**. Find `soul-wave-100-days` and click **Import**.
   (If you don't see it, click **Adjust GitHub App Permissions** and allow access to that repository.)
3. On the setup screen:
   - **Framework Preset:** `Other`
   - Leave Build and Output settings as they are.
   - Open **Environment Variables** and add these three (Name → Value):

     | Name | Value |
     |---|---|
     | `SUPABASE_URL` | your Project URL from Step 1.5 |
     | `SUPABASE_SECRET_KEY` | your Secret key from Step 1.6 |
     | `EDIT_PASSCODE` | your passcode from Step 1.7 |

4. Click **Deploy** and wait ~30 seconds. 🎉
5. Click the preview to open your site. Your public link looks like `https://soul-wave-100-days.vercel.app`.
   (Want a nicer name? **Project → Settings → Domains** lets you edit the `.vercel.app` name for free.)

### Step 4 · Use it

1. Open the link on your phone. In Safari tap **Share → Add to Home Screen** (Chrome: **⋮ → Add to Home screen**). Now it opens like an app.
2. Tap the **🔒** at the top right, enter your passcode → the lock turns into ✏️ and +/− buttons appear everywhere.
3. Every tap saves to the cloud straight away (you'll see "Saved ☁️"). Your phone remembers the passcode, so you only unlock once per device.
4. Share the link with anyone. They can look but can't edit.

**Check it really saves:** add a sale, close the tab, open the link on another device. The sale is still there.

---

## Everyday questions

**I changed the passcode or a key in Vercel but nothing happened.**
Environment variables only apply after a redeploy: Vercel → your project → **Deployments** → **⋯** on the latest → **Redeploy**.

**Will Supabase delete my data?** No. A free Supabase project *pauses* if nobody opens the site for 7 days. Your data stays safe; you'd just click **Restore** in Supabase. Opening the tracker daily keeps it awake.

**I tapped something by mistake.** Tap **−**, or type the right number in the box. Every change is also logged in the `tracker_log` table in Supabase (Table Editor), so nothing is ever truly lost.

**How do I change dates, goals, milestones or XP?** Weekly goals can be added, edited, moved to another week and deleted in the app (edit mode). Rest days can be moved by tapping a day on the stitch path. Everything else lives in `config.js`:
1. Open `config.js` in any text editor (TextEdit works; VS Code is nicer) and change the values.
2. In GitHub Desktop, write a short summary (e.g. "Set Run 2 budget") → **Commit to main** → **Push origin**.
3. Vercel redeploys automatically in under a minute.

**Let Claude / my agents update it:** see [AGENT_API.md](AGENT_API.md).

---

## Make one for someone else

- **Easiest:** they paste [`PROMPT.md`](PROMPT.md) into Claude with their own details. The site has a **✨ Make a tracker like this** button that shows it with a Copy button.
- **Fastest, reusing this code:** copy the whole folder, edit `config.js` (brand, dates, phases, goals, slots, milestones, XP). If their quests are different (e.g. not "Workshops" or "LinkedIn"), the quest card titles live in `app.js` (`kitsCard`, `workshopsCard`, `humanCard`, `corpCard`, `blogsCard`). Then do Steps 1–3 with **their own** Supabase project and passcode.

---

## Try it on your laptop (optional)

Needs Node.js 20+ (nodejs.org).

```bash
npm run dev
```

Open http://localhost:3000. Without Supabase settings it saves into a local `.data/` folder and the passcode is `soulwave`.
To test against your real database, run it with the three environment variables set.

## How the data is stored (for the curious)

One row in the `tracker` table holds the whole challenge as JSON. Every save goes through `/api/update`, which checks the passcode, applies the change on the server, and writes it back with a version number (`rev`), so a save from your phone and one from an agent at the same moment can't overwrite each other. XP, levels, CAC and pace are calculated from the saved numbers, so they can never drift out of sync. Row Level Security is on and the browser never sees your database key.
