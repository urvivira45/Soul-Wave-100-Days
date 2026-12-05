// Server-only: reads and writes the tracker data in Supabase (Postgres).
// Secrets come from environment variables and never reach the browser.
//   SUPABASE_URL          e.g. https://abcd1234.supabase.co
//   SUPABASE_SECRET_KEY   the "secret" (sb_secret_...) or legacy "service_role" key
// Without them (on your own computer only) it falls back to a local file so you can try it.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { normalize, applyOps, todayLocal } from './logic.js';

const ROW_ID = 'main';
const URL_ = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const useSupabase = !!(URL_ && KEY);

export class ConfigError extends Error {}

function headers(extra = {}) {
  const h = { apikey: KEY, 'Content-Type': 'application/json', ...extra };
  if (KEY.startsWith('eyJ')) h.Authorization = `Bearer ${KEY}`; // legacy JWT keys
  return h;
}
async function sb(method, p, body, extra) {
  const res = await fetch(`${URL_}/rest/v1/${p}`, { method, headers: headers(extra), body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

// ---- local file fallback (development only) ----
const LOCAL = path.join(process.cwd(), '.data', 'store.json');
async function localRead() {
  try { return JSON.parse(await fs.readFile(LOCAL, 'utf8')); } catch { return null; }
}
async function localWrite(row) {
  await fs.mkdir(path.dirname(LOCAL), { recursive: true });
  await fs.writeFile(LOCAL, JSON.stringify(row, null, 2));
}

function ensureConfigured() {
  if (!useSupabase && process.env.VERCEL) {
    throw new ConfigError('Database not connected yet: add SUPABASE_URL and SUPABASE_SECRET_KEY in Vercel → Settings → Environment Variables, then redeploy.');
  }
}

/** Returns { data, rev, updatedAt } */
export async function readData() {
  ensureConfigured();
  let row;
  if (useSupabase) {
    const rows = await sb('GET', `tracker?id=eq.${ROW_ID}&select=data,rev,updated_at`);
    row = rows[0];
  } else {
    row = await localRead();
  }
  return { data: normalize(row?.data), rev: row?.rev ?? 0, updatedAt: row?.updated_at ?? null };
}

/** Applies updates safely (retries if someone else saved at the same moment). */
export async function updateData(ops, source = 'app') {
  ensureConfigured();
  for (let attempt = 0; attempt < 4; attempt++) {
    const cur = await readData();
    const next = applyOps(cur.data, ops, todayLocal());
    const now = new Date().toISOString();
    const rev = cur.rev + 1;
    if (!useSupabase) {
      await localWrite({ data: next, rev, updated_at: now });
      return { data: next, rev, updatedAt: now };
    }
    let saved;
    if (cur.rev === 0) {
      try {
        saved = await sb('POST', 'tracker', [{ id: ROW_ID, data: next, rev, updated_at: now }], { Prefer: 'return=representation' });
      } catch (e) {
        if (!/409|duplicate/i.test(e.message)) throw e;
        saved = [];
      }
    } else {
      saved = await sb('PATCH', `tracker?id=eq.${ROW_ID}&rev=eq.${cur.rev}`, { data: next, rev, updated_at: now }, { Prefer: 'return=representation' });
    }
    if (saved && saved.length) {
      // keep a small history log of every change (never blocks the save)
      sb('POST', 'tracker_log', [{ source: String(source).slice(0, 40), ops }], { Prefer: 'return=minimal' }).catch(() => {});
      return { data: next, rev, updatedAt: now };
    }
    // someone saved in between: loop and re-apply on the fresh copy
  }
  throw new Error('Busy, please try again');
}

// ---- passcode ----
export function checkPasscode(given) {
  const real = process.env.EDIT_PASSCODE || (process.env.VERCEL ? '' : 'soulwave');
  if (!real) throw new ConfigError('EDIT_PASSCODE is not set in Vercel environment variables.');
  if (typeof given !== 'string' || !given) return false;
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

export function passcodeFrom(req) {
  const h = req.headers || {};
  const auth = h.authorization || h.Authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return h['x-passcode'] || req.body?.passcode || '';
}

export const storageMode = () => (useSupabase ? 'supabase' : 'local-file');
