const path = require('path');
const express = require('express');
const db = require('../db/database');
const auth = require('../lib/auth');
const status = require('../lib/status');

const router = express.Router();
const view = f => path.join(__dirname, '..', 'views', f);
const STATUSES = ['new', 'contacted', 'quoted', 'booked', 'completed', 'declined'];
const attempts = new Map();

router.get('/admin/login', (req, res) => (auth.isAuthed(req) ? res.redirect('/admin') : res.sendFile(view('login.html'))));

router.post('/admin/login', express.urlencoded({ extended: false }), (req, res) => {
  if (!auth.loginEnabled()) return res.redirect('/admin/login?disabled=1');
  const now = Date.now();
  const list = (attempts.get(req.ip) || []).filter(t => now - t < 15 * 60 * 1000);
  if (list.length >= 10) return res.redirect('/admin/login?locked=1');
  if (auth.checkPassword(req.body.password)) {
    attempts.delete(req.ip);
    auth.issue(res, req);
    return res.redirect('/admin');
  }
  attempts.set(req.ip, [...list, now]);
  res.redirect('/admin/login?error=1');
});

router.post('/admin/logout', (req, res) => { auth.clear(res); res.redirect('/admin/login'); });

router.get('/admin/api/status', (req, res) => res.json({ enabled: auth.loginEnabled() }));

router.get(['/admin', '/admin/'], auth.requireAuth, (req, res) => res.sendFile(view('admin.html')));

router.get('/admin/api/inquiries', auth.requireAuth, (req, res) => {
  res.json(db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC, id DESC').all());
});
router.patch('/admin/api/inquiries/:id', auth.requireAuth, express.json(), (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Bad status' });
  const r = db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ ok: r.changes > 0 });
});
router.delete('/admin/api/inquiries/:id', auth.requireAuth, (req, res) => {
  const r = db.prepare('DELETE FROM inquiries WHERE id = ?').run(req.params.id);
  res.json({ ok: r.changes > 0 });
});
router.get('/admin/api/today', auth.requireAuth, (req, res) => {
  const s = status.getSettings();
  res.json({ ...status.publicStatus(), today: status.todayET() , raw: s });
});
router.put('/admin/api/today', auth.requireAuth, express.json(), (req, res) => {
  const b = req.body || {};
  if ('closed_today' in b) status.setSetting('closed_date', b.closed_today ? status.todayET() : '');
  if ('closed_message' in b) status.setSetting('closed_message', b.closed_message);
  if ('banner' in b) status.setSetting('banner', b.banner);
  res.json({ ok: true, ...status.publicStatus() });
});
router.use('/admin', auth.requireAuth);
module.exports = router;
