// Tests api/contact.js with a stubbed mail transport (sends nothing). Run: node scripts/test-contact-api.js
const { Readable } = require('stream');
const handler = require('../api/contact.js');
const sent = [];
handler._transport = { sendMail: async m => { sent.push(m); return {}; } };
function call(method, body, type = 'application/json', ip = '1.1.1.1') {
  const raw = body == null ? '' : (typeof body === 'string' ? body : JSON.stringify(body));
  const req = Readable.from(raw ? [raw] : []);
  req.method = method; req.headers = { 'content-type': type, 'x-forwarded-for': ip };
  return new Promise(resolve => {
    const res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { resolve({ status: this.statusCode, headers: this.headers, body: b }); } };
    handler(req, res);
  });
}
const good = { name: 'Test Person', phone: '(305) 555-0100', location: '33301', service: 'Biohazard Cleanup', preferredContact: 'Text', email: '', note: 'Condo, 3rd floor', page: '/biohazard-cleanup/', formLocation: 'service:biohazard-cleanup', utm: { utm_source: 'google', utm_medium: 'cpc' } };
const results = [];
const check = (name, cond, detail) => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
(async () => {
  delete process.env.GMAIL_USER;
  let r = await call('POST', good, 'application/json', '9.9.9.1');
  check('missing creds -> 503, nothing sent, no fake success', r.status === 503 && sent.length === 0 && !/"ok"/.test(r.body), r.body);
  process.env.GMAIL_USER = 'info@peakbioclean.com'; process.env.GMAIL_APP_PASSWORD = 'x';
  r = await call('GET'); check('GET -> 405', r.status === 405);
  r = await call('POST', good, 'application/json', '9.9.9.2');
  check('valid JSON -> 200 ok', r.status === 200 && JSON.parse(r.body).ok === true);
  check('email + sms sent (2 messages)', sent.length === 2, sent.map(m => m.to).join(','));
  check('from name has no hyphen', sent[0].from.startsWith('Peak Bio Clean Website'));
  check('email contains UTM + preferred contact', /utm_source=google/.test(sent[0].text) && /Preferred contact: Text/.test(sent[0].text));
  sent.length = 0;
  r = await call('POST', { name: 'Old Form', phone: '4075550100', service: 'Hoarding Cleanup', area: 'Broward', source: 'hero' }, 'application/json', '9.9.9.3');
  check('legacy payload (area/source) accepted', r.status === 200 && sent.length === 2 && /ZIP \/ city: Broward/.test(sent[0].text));
  sent.length = 0;
  r = await call('POST', { ...good, phone: '123' }, 'application/json', '9.9.9.4');
  check('invalid phone -> 400, not sent', r.status === 400 && sent.length === 0, r.body);
  r = await call('POST', { ...good, service: '' , name: ''}, 'application/json', '9.9.9.4');
  check('missing name+service -> 400', r.status === 400 && /name/.test(r.body) && /service/.test(r.body));
  r = await call('POST', { ...good, website: 'http://spam' }, 'application/json', '9.9.9.5');
  check('honeypot -> 200 but nothing sent', r.status === 200 && sent.length === 0);
  r = await call('POST', '{bad json', 'application/json', '9.9.9.6');
  check('malformed JSON -> 400', r.status === 400);
  r = await call('POST', new URLSearchParams({ name: 'No JS', phone: '3055550100', location: 'Miami', service: 'Blood Cleanup' }).toString(), 'application/x-www-form-urlencoded', '9.9.9.7');
  check('urlencoded (no-JS) -> 303 /thank-you/', r.status === 303 && r.headers.location === '/thank-you/' && sent.length === 2);
  r = await call('POST', 'name=x', 'application/x-www-form-urlencoded', '9.9.9.7');
  check('urlencoded invalid -> 400 HTML page with phone', r.status === 400 && /407\) 758-0682/.test(r.body));
  sent.length = 0;
  r = await call('POST', { ...good, name: 'Evil\r\nBcc: x@y.z <script>', location: 'Mia\nmi' }, 'application/json', '9.9.9.8');
  check('header injection neutralized + html escaped', !/[\r\n]/.test(sent[0].subject) && !/<script>/.test(sent[0].html));
  let codes = [];
  for (let i = 0; i < 7; i++) codes.push((await call('POST', good, 'application/json', '7.7.7.7')).status);
  check('rate limit after 5 per 10 min', codes.join(',') === '200,200,200,200,200,429,429', codes.join(','));
  handler._transport = { sendMail: async () => { throw Object.assign(new Error('smtp down'), { code: 'ECONN' }); } };
  r = await call('POST', good, 'application/json', '9.9.9.9');
  check('SMTP failure -> 502, no fake success', r.status === 502 && !/"ok"/.test(r.body));
  console.log(results.join('\n'));
  process.exit(results.some(x => x.startsWith('FAIL')) ? 1 : 0);
})();
