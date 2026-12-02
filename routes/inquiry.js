const express = require('express');
const db = require('../db/database');
const { notifyInquiry } = require('../lib/mailer');

const router = express.Router();
const TYPES = ['Custom Order', 'Catering', 'Wholesale'];
const FIELDS = ['first_name', 'last_name', 'email', 'phone', 'company', 'event_date', 'occasion', 'is_wedding', 'servings',
  'allergies', 'cake_size', 'cake_flavors', 'cookie_flavors', 'other_goodies', 'vision', 'inspiration_link', 'pickup'];

const clean = (v, max = 2000) => (Array.isArray(v) ? v.join(', ') : String(v ?? '')).trim().slice(0, max);
const hits = new Map(); // simple per-IP rate limit

router.post('/', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot

  const now = Date.now(), ip = req.ip;
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return res.status(429).json({ error: 'Too many submissions — please email us instead.' });
  hits.set(ip, [...recent, now]);

  const data = { inquiry_type: TYPES.includes(b.inquiry_type) ? b.inquiry_type : 'Custom Order' };
  FIELDS.forEach(f => { data[f] = clean(b[f]); });

  const missing = ['last_name', 'email', 'phone', 'vision'].filter(f => !data[f]);
  if (data.inquiry_type !== 'Wholesale' && !data.event_date) missing.push('event_date');
  if (missing.length) return res.status(400).json({ error: 'Please fill in all required fields.', missing });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return res.status(400).json({ error: 'Please enter a valid email.' });

  const cols = Object.keys(data);
  const info = db.prepare(`INSERT INTO inquiries (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map(c => data[c]));
  notifyInquiry(data);
  res.json({ ok: true, id: info.lastInsertRowid });
});
module.exports = router;
