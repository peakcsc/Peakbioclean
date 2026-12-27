// Receives estimate requests from the website's lead forms and emails them to info@peakbioclean.com
// via Gmail SMTP (App Password), plus a best-effort text to the owner's phone.
// Required Vercel env vars on THIS project (separate from the dashboard project):
//   GMAIL_USER (info@peakbioclean.com), GMAIL_APP_PASSWORD (16-char app password)
// Accepts JSON (the site's script) or a normal form post (browsers without JavaScript; answered
// with a redirect to /thank-you/). The form asks only for name, phone, and call-or-text; the service
// comes from the page the form is on. Older payloads with location, email, or note still work.
const nodemailer = require('nodemailer');

const TO_EMAIL = 'info@peakbioclean.com';
const TO_SMS = '4077580682@vtext.com';
const FROM_NAME = 'Peak Bio Clean Website';

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const oneLine = s => s.replace(/[\r\n]+/g, ' ');

// Best-effort rate limit per IP (per warm serverless instance; not a hard guarantee).
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > MAX_PER_WINDOW;
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = typeof req.body === 'string' ? req.body : '';
  if (!raw) { for await (const c of req) { raw += c; if (raw.length > 20000) break; } }
  const type = String(req.headers['content-type'] || '');
  if (type.includes('application/x-www-form-urlencoded')) return Object.fromEntries(new URLSearchParams(raw));
  return raw ? JSON.parse(raw) : {};
}

function validate(p) {
  const lead = {
    name: clean(p.name, 80),
    phone: clean(p.phone, 25),
    location: clean(p.location || p.area, 60),
    service: clean(p.service, 80),
    preferredContact: ['Call', 'Text', 'Email'].includes(p.preferredContact) ? p.preferredContact : 'Call',
    email: clean(p.email, 120),
    note: clean(p.note, 500),
    page: clean(p.page || p.source, 200),
    formLocation: clean(p.formLocation, 80)
  };
  const utm = {};
  if (p.utm && typeof p.utm === 'object') {
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'landing_page'].forEach(k => { if (p.utm[k]) utm[k] = clean(p.utm[k], 100); });
  }
  lead.utm = utm;
  const errors = [];
  if (lead.name.length < 2) errors.push('Please enter your name.');
  if (lead.phone.replace(/\D/g, '').length < 10) errors.push('Please enter a phone number with area code.');
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.push('Please check the email address.');
  return { lead, errors };
}

function respond(res, isForm, status, body) {
  res.setHeader('cache-control', 'no-store');
  if (isForm) {
    if (status === 200) { res.statusCode = 303; res.setHeader('location', '/thank-you/'); return res.end(); }
    res.statusCode = status; res.setHeader('content-type', 'text/html; charset=utf-8');
    return res.end(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Request not sent | Peak Bio Clean</title></head><body style="font-family:system-ui,sans-serif;max-width:640px;margin:3rem auto;padding:0 1rem;line-height:1.6"><h1>Your request was not sent</h1><p>${esc(body.error || 'Something went wrong.')}</p><p>Please go back and try again, or call <a href="tel:+14077580682">(407) 758-0682</a>. Our phone line is answered 24/7.</p></body></html>`);
  }
  res.statusCode = status; res.setHeader('content-type', 'application/json');
  return res.end(JSON.stringify(body));
}

async function handler(req, res) {
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  const isForm = String(req.headers['content-type'] || '').includes('application/x-www-form-urlencoded');
  if (req.method !== 'POST') return respond(res, false, 405, { error: 'Method not allowed' });

  let p;
  try { p = await readBody(req); } catch (e) { return respond(res, isForm, 400, { error: 'We could not read your request.' }); }
  if (!p || typeof p !== 'object') p = {};

  // Honeypot: real visitors never see or fill this field. Pretend success, send nothing.
  if (p.website) return respond(res, isForm, 200, { ok: true });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || 'unknown';
  if (rateLimited(ip)) return respond(res, isForm, 429, { error: 'Too many requests. Please call (407) 758-0682.' });

  const { lead, errors } = validate(p);
  if (errors.length) return respond(res, isForm, 400, { error: errors.join(' ') });

  const GMAIL_USER = process.env.GMAIL_USER;
  const GMAIL_APP_PASSWORD = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    console.error('contact: email credentials are not configured');
    return respond(res, isForm, 503, { error: 'Online requests are temporarily unavailable.' });
  }

  const transporter = module.exports._transport || nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD }
  });
  const received = new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' ET';
  const utmText = Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(', ');
  const rows = [
    ['Name', lead.name], ['Phone', lead.phone], ['Preferred contact', lead.preferredContact],
    ['Service page', lead.service || '—'],
    ...(lead.location ? [['ZIP / city', lead.location]] : []), ...(lead.email ? [['Email', lead.email]] : []), ...(lead.note ? [['Note', lead.note]] : []),
    ['Page', lead.page || '—'], ['Form', lead.formLocation || '—'], ['Campaign', utmText || '—'], ['Received', received]
  ];
  const text = 'New website estimate request\n\n' + rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<h2>New website estimate request</h2><table cellpadding="6" style="border-collapse:collapse">${rows.map(([k, v]) =>
    `<tr><td><strong>${esc(k)}</strong></td><td>${k === 'Phone' ? `<a href="tel:${esc(v.replace(/[^0-9+]/g, ''))}">${esc(v)}</a>` : esc(v)}</td></tr>`).join('')}</table>`;

  try {
    await transporter.sendMail({
      from: `${FROM_NAME} <${GMAIL_USER}>`, to: TO_EMAIL,
      replyTo: lead.email || GMAIL_USER,
      subject: oneLine(`New lead: ${lead.name} (${lead.preferredContact === 'Text' ? 'text' : 'call'})${lead.service ? ' — ' + lead.service : ''}`),
      text, html
    });
  } catch (e) {
    console.error('contact: email send failed:', e && e.code);
    return respond(res, isForm, 502, { error: 'Your request could not be delivered.' });
  }

  try {
    await transporter.sendMail({
      from: `${FROM_NAME} <${GMAIL_USER}>`, to: TO_SMS, subject: '',
      text: oneLine(`New lead: ${lead.name}, ${lead.phone}. Prefers: ${lead.preferredContact}.${lead.service ? ' Page: ' + lead.service + '.' : ''}`).slice(0, 300)
    });
  } catch (smsErr) {
    console.error('contact: SMS gateway send failed:', smsErr && smsErr.code);
  }

  return respond(res, isForm, 200, { ok: true });
}

module.exports = handler;
module.exports._resetRateLimit = () => hits.clear();
