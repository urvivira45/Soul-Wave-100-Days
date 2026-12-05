// POST /api/update  — passcode protected. Used by the website AND by AI agents.
// Passcode: header "Authorization: Bearer <passcode>" (or "x-passcode", or "passcode" in the body).
// Body examples (see AGENT_API.md):
//   { "add": { "kits.runs.run1.sales": 5, "kits.runs.run1.spend": 2400 } }
//   { "set": { "human.followers": 1350 } }
//   { "ops": [ { "op": "milestone", "id": "m4", "patch": { "done": true } } ] }
import { updateData, checkPasscode, passcodeFrom, ConfigError } from '../lib/store.js';
import { opsFromBody, summarize, todayLocal } from '../lib/logic.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    return res.status(200).json({ help: 'POST JSON here with your passcode. See AGENT_API.md in the project for examples.' });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    if (!checkPasscode(passcodeFrom(req))) {
      await new Promise((r) => setTimeout(r, 700));
      return res.status(401).json({ error: 'Wrong or missing passcode' });
    }
    let body = req.body;
    if (typeof body === 'string') body = JSON.parse(body || '{}');
    const ops = opsFromBody(body);
    const source = String(req.headers['x-source'] || body.source || 'api');
    const { data, rev, updatedAt } = await updateData(ops, source);
    res.status(200).json({ ok: true, rev, updatedAt, data, summary: summarize(data, todayLocal()) });
  } catch (e) {
    const code = e instanceof ConfigError ? 503 : /Supabase|Busy/.test(e.message) ? 500 : 400;
    res.status(code).json({ error: e.message });
  }
}
