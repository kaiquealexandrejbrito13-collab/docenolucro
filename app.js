import { readFileSync } from 'node:fs';
import { join } from 'node:path';
// Só entrega o app para quem está logado e com assinatura em dia
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = 'https://qgggmdqqjsgrsdpdnbhp.supabase.co';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!key) return res.status(503).end();
  const u = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: req.headers.authorization || '' } });
  if (!u.ok) return res.status(401).end();
  const email = (await u.json()).email.toLowerCase();
  const r = await fetch(`${url}/rest/v1/subscribers?select=expires_at&status=eq.active&email=eq.${encodeURIComponent(email)}`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!r.ok) return res.status(500).end();
  const [s] = await r.json();
  if (!s || new Date(s.expires_at) < new Date()) return res.status(402).end();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(readFileSync(join(process.cwd(), 'private/app.html'), 'utf8'));
}
