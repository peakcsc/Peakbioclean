// Receives lead submissions from the homepage's quote-request forms (hero + contact
// section) and emails them to info@peakbioclean.com via Gmail SMTP (App Password).
// Required Vercel env vars on THIS project (separate from the dashboard project):
//   GMAIL_USER (info@peakbioclean.com), GMAIL_APP_PASSWORD (16-char app password)
const nodemailer = require('nodemailer');

const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') {
    res.statusCode = 405; res.setHeader('content-type', 'application/json');
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }
  try {
    let p = req.body;
    if (!p || typeof p !== 'object') {
      let raw = ''; for await (const c of req) raw += c; p = raw ? JSON.parse(raw) : {};
    }

    const name = (p.name || '').toString().trim();
    const phone = (p.phone || '').toString().trim();
    const service = (p.service || '').toString().trim();
    const area = (p.area || '').toString().trim();
    const source = (p.source || 'website').toString().trim();

    if (!name) throw Error('Name is required');
    if (!phone) throw Error('Phone is required');
    if (!service) throw Error('Service is required');
    if (!area) throw Error('Area is required');

    const GMAIL_USER = process.env.GMAIL_USER;
    const GMAIL_APP_PASSWORD = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
      throw Error('Email is not connected yet. Add GMAIL_USER and GMAIL_APP_PASSWORD in Vercel for this project.');
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD }
    });

    const subject = `New lead: ${service} — ${area}`;
    const text = `New website lead\n\nName: ${name}\nPhone: ${phone}\nService: ${service}\nArea: ${area}\nSource: ${source}\nReceived: ${new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })} ET`;
    const html = `<h2>New website lead</h2>
<table cellpadding="6" style="border-collapse:collapse">
<tr><td><strong>Name</strong></td><td>${esc(name)}</td></tr>
<tr><td><strong>Phone</strong></td><td><a href="tel:${esc(phone.replace(/[^0-9+]/g, ''))}">${esc(phone)}</a></td></tr>
<tr><td><strong>Service</strong></td><td>${esc(service)}</td></tr>
<tr><td><strong>Area</strong></td><td>${esc(area)}</td></tr>
<tr><td><strong>Source</strong></td><td>${esc(source)}</td></tr>
</table>`;

    await transporter.sendMail({
      from: `Peak Bio-Clean Website <${GMAIL_USER}>`,
      to: 'info@peakbioclean.com',
      replyTo: GMAIL_USER,
      subject,
      text,
      html
    });

    // Also text the owner via Verizon's email-to-SMS gateway (best-effort — don't
    // fail the lead if the carrier gateway rejects or delays it).
    try {
      await transporter.sendMail({
        from: `Peak Bio-Clean Website <${GMAIL_USER}>`,
        to: '4077580682@vtext.com',
        subject: '',
        text: `New lead: ${service} (${area}). ${name}, ${phone}.`
      });
    } catch (smsErr) {
      console.error('SMS gateway send failed:', smsErr);
    }

    res.statusCode = 200; res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'no-store');
    res.end(JSON.stringify({ ok: true }));
  } catch (e) {
    res.statusCode = 400; res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: e?.message || 'Lead submission failed' }));
  }
};
