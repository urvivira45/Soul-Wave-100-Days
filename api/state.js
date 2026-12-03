// GET /api/state  → public, read-only. Anyone with the link can view.
import { readData, ConfigError } from '../lib/store.js';
import { summarize, todayLocal } from '../lib/logic.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET' });
  try {
    const { data, rev, updatedAt } = await readData();
    res.status(200).json({ data, rev, updatedAt, summary: summarize(data, todayLocal()) });
  } catch (e) {
    res.status(e instanceof ConfigError ? 503 : 500).json({ error: e.message });
  }
}
