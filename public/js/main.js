// Sea Spray Confections — shared site script
// Flavor lists come straight from the bakery's current order form. "*" = contains nuts.
const FLAVORS = {
  cakes: ['Vanilla', 'Chocolate', 'Peanut Butter*', 'Chocolate Raspberry', 'Marble', 'Lemon', 'Lemon-Blueberry', 'Carrot',
    'Espresso Martini', 'Apple Cider', 'Red Velvet', 'Strawberry', 'Key Lime Pie', 'Confetti', 'Chai Spice', 'Pumpkin Spice',
    'White Mocha', 'Yuzu Mandarin Margarita', 'Guava Margarita', 'Coconut', 'Almond Joy*', "S'mores", 'London Fog',
    'Strawberry Shortcake', 'Mango', 'Peach', 'Hot Toddy', 'Irish Coffee', 'Banana Split (hold the bananas!)', 'Snickers',
    "Baker's Choice Variety Pack"],
  cookies: ['DIY Cookie Kit: Gingerbread', 'DIY Cookie Kit: Sugar Cookies', 'Chocolate Chip', 'Salted Caramel', 'Mexican Hot Cocoa',
    'Ginger Molasses', 'Biscoff Cookie Butter', 'Pistachio Dark Chocolate*', 'Strawberry White Chocolate', 'Red Velvet White Chocolate',
    'Peanut Butter*', 'PB Snickers*', 'Mexican Wedding*', 'Chai Snickerdoodle', 'Frosted Sugar Cookies', 'Maple Oatmeal Cream Pie',
    'Alfajores', 'Whoopie Pie: Caramel Espresso', 'Whoopie Pie: Classic', 'Whoopie Pie: Maple', 'Whoopie Pie: Apple Cider',
    'Whoopie Pie: Pumpkin', "Baker's Choice: One Flavor", "Baker's Choice: Variety Pack"],
  goodies: ['Ultimate Fudge Brownies', 'Cake Pops', 'Dipped Treats', 'Dessert Shooters', 'Tiramisu', 'Cheesecake', "S'mores Banana Bread",
    'Pumpkin Bread', 'Pumpkin Nutella Bread*', 'Muffins', 'Scones', 'Cinnamon Bread', 'Take n’ Bake Cinnamon Buns', 'Pies (seasonal)']
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Mobile nav
const toggle = $('.menu-toggle'), links = $('.nav-links');
if (toggle) {
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); toggle.setAttribute('aria-expanded', false); }));
}

// Flavor wall tabs
const chipsBox = $('#flavor-chips');
if (chipsBox) {
  const show = key => {
    chipsBox.innerHTML = FLAVORS[key].map(f => {
      const nut = f.endsWith('*');
      return `<span class="chip${nut ? ' nut' : ''}">${esc(nut ? f.slice(0, -1) : f)}</span>`;
    }).join('');
    $$('.tabs .tab').forEach(t => t.setAttribute('aria-selected', t.dataset.tab === key));
  };
  $$('.tabs .tab').forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
  show('cakes');
}

// Gallery lightbox
const lb = $('#lightbox');
if (lb) {
  const img = $('img', lb);
  $$('.gallery figure').forEach(f => f.addEventListener('click', () => {
    const src = $('img', f);
    img.src = src.src; img.alt = src.alt; lb.classList.add('open');
  }));
  const close = () => lb.classList.remove('open');
  lb.addEventListener('click', e => { if (e.target !== img) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

// Order inquiry form
const form = $('#order-form');
if (form) {
  const fill = (id, list, name) => {
    $(id).innerHTML = list.map(f => {
      const label = f.endsWith('*') ? f.slice(0, -1) + ' (contains nuts)' : f;
      return `<label><input type="checkbox" name="${name}" value="${esc(label)}"><span>${esc(label)}</span></label>`;
    }).join('');
  };
  fill('#cake-flavors', [...FLAVORS.cakes, 'Other'], 'cake_flavors');
  fill('#cookie-flavors', [...FLAVORS.cookies, 'Other'], 'cookie_flavors');
  fill('#other-goodies', [...FLAVORS.goodies, 'Unsure — help me build a beautiful dessert table!'], 'other_goodies');

  // Event date must be at least 3 days out (72-hour notice)
  const d = new Date(); d.setDate(d.getDate() + 3);
  $('#event_date').min = d.toISOString().slice(0, 10);

  // Preselect type from ?type=
  const qType = new URLSearchParams(location.search).get('type');
  const map = { catering: 'Catering', wholesale: 'Wholesale' };
  if (map[qType]) form.querySelector(`input[name="inquiry_type"][value="${map[qType]}"]`).checked = true;

  const syncType = () => {
    const t = form.inquiry_type.value;
    $$('[data-show]').forEach(el => { el.hidden = !el.dataset.show.split(',').includes(t); });
    $('#event_date').required = t !== 'Wholesale';
    $('#date-req').hidden = t === 'Wholesale';
    $('#vision-label').textContent = t === 'Wholesale' ? 'Tell us about your business & what you’d like to carry' :
      t === 'Catering' ? 'Tell us about your event — headcount, setting, vibe' : 'Describe your theme, colors, vision, etc!';
  };
  $$('input[name="inquiry_type"]').forEach(r => r.addEventListener('change', syncType));
  syncType();

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('#form-msg'), btn = $('button[type="submit"]', form);
    msg.className = 'form-msg';
    const fd = new FormData(form), body = {};
    for (const [k, v] of fd.entries()) body[k] = body[k] ? [].concat(body[k], v) : v;
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const r = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Something went wrong.');
      form.reset(); syncType();
      msg.textContent = 'Got it! 🧁 Your inquiry is in. Victoria reviews every request personally and will reach out to confirm details and availability.';
      msg.classList.add('ok');
    } catch (err) {
      msg.textContent = err.message + ' You can also email seasprayconfections@gmail.com.';
      msg.classList.add('err');
    } finally {
      btn.disabled = false; btn.textContent = 'Send My Inquiry';
      msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

// Gallery filter + show more
const grid = $('#gallery-grid');
if (grid) {
  const more = $('#gallery-more'), LIMIT = 12;
  let filter = 'all', expanded = false;
  const apply = () => {
    const figs = $$('figure', grid).filter(f => filter === 'all' || f.dataset.cat === filter);
    $$('figure', grid).forEach(f => f.classList.add('is-hidden'));
    figs.forEach((f, i) => { if (expanded || i < LIMIT) f.classList.remove('is-hidden'); });
    more.hidden = expanded || figs.length <= LIMIT;
  };
  $$('.gallery-filters .tab').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.filter; expanded = false;
    $$('.gallery-filters .tab').forEach(x => x.setAttribute('aria-pressed', x === b));
    apply();
  }));
  more.addEventListener('click', () => { expanded = true; apply(); });
  apply();
}

// Closed-today switch + banner, set from the dashboard
(async () => {
  try {
    const r = await fetch('/api/status', { cache: 'no-store' });
    if (!r.ok) return;
    const s = await r.json();
    const bars = [];
    if (s.closed_today) {
      const d = document.createElement('div');
      d.className = 'announce closed'; d.setAttribute('role', 'status');
      d.textContent = 'The Saco bakery is closed today.';
      if (s.closed_message) { const m = document.createElement('span'); m.textContent = ' ' + s.closed_message; d.appendChild(m); }
      bars.push(d);
      $$('.hours-saco').forEach(h => {
        const pill = document.createElement('div'); pill.className = 'closed-pill'; pill.textContent = 'CLOSED TODAY';
        h.prepend(pill);
      });
    }
    if (s.banner) {
      const b = document.createElement('div');
      b.className = 'announce banner'; b.textContent = s.banner;
      bars.push(b);
    }
    bars.reverse().forEach(el => document.body.prepend(el));
  } catch (e) { /* site works fine without it */ }
})();
