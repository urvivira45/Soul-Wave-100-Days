// POST /api/auth  { "passcode": "..." }  → { ok: true } if the passcode is right.
import { checkPasscode, passcodeFrom, ConfigError } from '../lib/store.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    if (checkPasscode(passcodeFrom(req))) return res.status(200).json({ ok: true });
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    res.status(401).json({ ok: false, error: 'Wrong passcode' });
  } catch (e) {
    res.status(e instanceof ConfigError ? 503 : 500).json({ error: e.message });
  }
}
