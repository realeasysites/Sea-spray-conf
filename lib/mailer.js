const nodemailer = require('nodemailer');

let transporter = null;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  const port = Number(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port, secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function notifyInquiry(i) {
  if (!transporter || !process.env.NOTIFY_EMAIL) return;
  const rows = [
    ['Type', i.inquiry_type], ['Name', `${i.first_name || ''} ${i.last_name}`], ['Phone', i.phone], ['Email', i.email],
    ['Company', i.company], ['Event date', i.event_date], ['Occasion', i.occasion], ['Wedding/elopement', i.is_wedding],
    ['Servings', i.servings], ['Allergies', i.allergies], ['Cake size', i.cake_size], ['Cake/cupcake flavors', i.cake_flavors],
    ['Cookie flavors', i.cookie_flavors], ['Other goodies', i.other_goodies], ['Pickup', i.pickup],
    ['Inspiration link', i.inspiration_link], ['Vision', i.vision]
  ].filter(r => r[1]);
  const html = `<h2 style="color:#19497f">New ${esc(i.inquiry_type)} inquiry</h2><table cellpadding="6" style="border-collapse:collapse;font-family:Arial">` +
    rows.map(([k, v]) => `<tr><td style="font-weight:bold;vertical-align:top">${esc(k)}</td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('') +
    `</table><p>Manage it in your dashboard: /admin</p>`;
  try {
    await transporter.sendMail({
      from: `"Sea Spray Website" <${process.env.SMTP_USER}>`,
      to: process.env.NOTIFY_EMAIL, replyTo: i.email,
      subject: `New ${i.inquiry_type} inquiry — ${i.first_name || ''} ${i.last_name}${i.event_date ? ' (' + i.event_date + ')' : ''}`,
      html
    });
  } catch (e) { console.error('Email notify failed:', e.message); }
}
module.exports = { notifyInquiry };
