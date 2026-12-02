const db = require('../db/database');

// Bakery's local date (Saco, ME). The closed-today switch only applies to this date,
// so it turns itself off at midnight without anyone touching it.
function todayET() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

const DEFAULTS = { closed_date: '', closed_message: '', banner: '' };

function getSettings() {
  const out = { ...DEFAULTS };
  db.prepare('SELECT key, value FROM settings').all().forEach(r => { if (r.key in out) out[r.key] = r.value; });
  return out;
}

function setSetting(key, value) {
  if (!(key in DEFAULTS)) return;
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, String(value ?? '').slice(0, 300));
}

function publicStatus() {
  const s = getSettings();
  return {
    closed_today: s.closed_date === todayET(),
    closed_message: s.closed_message,
    banner: s.banner
  };
}

module.exports = { todayET, getSettings, setSetting, publicStatus };
