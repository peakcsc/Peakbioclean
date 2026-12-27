// Browser + accessibility tests. Needs a local server on :8765 (python3 -m http.server 8765) and axe-core
// installed next to this script or on NODE_PATH. Run: NODE_PATH=$(npm root -g) node scripts/test-ui.js
const { chromium } = require('playwright');
const axeSrc = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = 'http://127.0.0.1:8765';
const out = [];
const check = (n, c, d) => out.push(`${c ? 'PASS' : 'FAIL'} ${n}${d ? ' — ' + d : ''}`);
(async () => {
  const b = await chromium.launch();
  // --- Form flow, mobile ---
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  let apiBody = null, mode = 'ok';
  await p.route('**/api/contact', async route => {
    apiBody = JSON.parse(route.request().postData());
    if (mode === 'ok') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    return route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Online requests are temporarily unavailable."}' });
  });
  await p.goto(BASE + '/biohazard-cleanup/?utm_source=google&utm_medium=cpc&utm_campaign=test');
  const fieldNames = await p.$$eval('form[data-lead-form] input:not([type=hidden]):not([name=website]), form[data-lead-form] select, form[data-lead-form] textarea', els => [...new Set(els.map(e => e.name))]);
  check('form asks only name, phone, contact method', fieldNames.join(',') === 'name,phone,preferredContact', fieldNames.join(','));
  check('page service sent as hidden context', await p.$eval('form[data-lead-form] input[name=service]', s => s.type === 'hidden' && s.value === 'Biohazard Cleanup'));
  await p.click('form[data-lead-form] button[type=submit]');
  const invalid = await p.$$eval('[aria-invalid=true]', els => els.map(e => e.id));
  check('empty submit shows inline errors', invalid.join(',') === 'lf-name,lf-phone', invalid.join(','));
  check('focus moved to first invalid field', await p.evaluate(() => document.activeElement.id) === 'lf-name');
  check('no request sent when invalid', apiBody === null);
  await p.fill('#lf-name', 'Test Person'); await p.fill('#lf-phone', '305 555 0100');
  await p.check('input[value=Text]');
  mode = 'fail';
  await p.click('form[data-lead-form] button[type=submit]');
  await p.waitForSelector('.form-status.is-error');
  const errText = await p.textContent('.form-status');
  check('server failure shows error, not success', /not sent/.test(errText) && !(await p.$('.form-success')), errText.trim());
  mode = 'ok';
  await p.click('form[data-lead-form] button[type=submit]');
  await p.waitForSelector('.form-success');
  check('success state shown and focused', await p.evaluate(() => document.activeElement.classList.contains('form-success')));
  check('payload has utm + page + preferredContact', apiBody.utm.utm_source === 'google' && apiBody.page === '/biohazard-cleanup/' && apiBody.preferredContact === 'Text', JSON.stringify(apiBody.utm));
  const dl = await p.evaluate(() => window.dataLayer);
  const evNames = dl.map(e => e.event);
  check('events: start, error, success', ['lead_form_start', 'lead_submit_error', 'lead_submit_success'].every(e => evNames.includes(e)), evNames.join(','));
  const dlStr = JSON.stringify(dl);
  check('no PII in dataLayer', !/Test Person|555|33301/.test(dlStr));
  await p.click('.mobile-bar .mb-call', { noWaitAfter: true }).catch(() => {});
  const dl2 = await p.evaluate(() => window.dataLayer.filter(e => e.event === 'phone_click'));
  check('phone_click event tracked', dl2.length === 1 && dl2[0].link_location === 'mobile_bar', JSON.stringify(dl2));
  // mobile menu
  await p.goto(BASE + '/');
  await p.click('.nav-toggle');
  check('menu opens, aria-expanded true', await p.$eval('.nav-toggle', e => e.getAttribute('aria-expanded')) === 'true' && await p.isVisible('#navMenu'));
  await p.click('button[aria-controls=dd-services]');
  check('services submenu opens on tap', await p.isVisible('#dd-services a[href="/hoarding-cleanup/"]'));
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  check('Escape closes menu', await p.$eval('.nav-toggle', e => e.getAttribute('aria-expanded')) === 'false');
  // mobile bar doesn't cover form submit: scroll to the button and check overlap
  await p.goto(BASE + '/#estimate');
  await p.$eval('form[data-lead-form] button[type=submit]', e => e.scrollIntoView({ block: 'end' }));
  await p.evaluate(() => window.scrollBy(0, 60));
  const overlap = await p.evaluate(() => { const b = document.querySelector('form[data-lead-form] button[type=submit]').getBoundingClientRect(); const m = document.querySelector('.mobile-bar').getBoundingClientRect(); return b.bottom > m.top && b.top < m.bottom; });
  await p.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })); await p.waitForTimeout(300);
  const end = await p.evaluate(() => { const f = document.querySelector('.footer-bottom').getBoundingClientRect(); const m = document.querySelector('.mobile-bar').getBoundingClientRect(); return f.bottom <= m.top + 1; });
  check('mobile bar leaves page end reachable (body padding)', end);
  // small touch targets in main nav/footer/forms
  const small = await p.evaluate(() => [...document.querySelectorAll('main a.btn, main button, input, select, .mobile-bar a, .nav-toggle, .site-footer a')].filter(e => { const r = (e.type === 'radio' ? e.closest('label') : e).getBoundingClientRect(); return r.width > 0 && (r.height < 24); }).map(e => e.outerHTML.slice(0, 60)));
  check('no tiny touch targets (<24px)', small.length === 0, small.slice(0, 3).join(' | '));
  await ctx.close();
  // desktop keyboard nav
  const d = await b.newPage({ viewport: { width: 1366, height: 900 } });
  await d.goto(BASE + '/');
  await d.keyboard.press('Tab');
  check('first Tab focuses skip link', await d.evaluate(() => document.activeElement.className) === 'skip-link');
  await d.focus('button[aria-controls=dd-areas]'); await d.keyboard.press('Enter');
  check('desktop dropdown opens with keyboard', await d.isVisible('#dd-areas a[href="/broward-county/"]'));
  // gallery
  await d.goto(BASE + '/gallery/');
  await d.click('.gallery-filter[data-filter=commercial]');
  const vis = await d.$$eval('.gallery-item', els => els.filter(e => !e.hidden).length);
  check('gallery filter works', vis === 3, String(vis));
  await d.click('.gallery-item:not([hidden])');
  check('lightbox opens', await d.isVisible('#lightbox'));
  await d.keyboard.press('Escape');
  check('lightbox closes with Escape', !(await d.isVisible('#lightbox')));
  // axe on key pages, both viewports
  for (const [w, h] of [[390, 844], [1366, 900]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } });
    for (const u of ['/', '/biohazard-cleanup/', '/hoarding-cleanup-fort-lauderdale/', '/broward-county/', '/service-areas/', '/insurance-and-cost/', '/about/', '/contact/', '/help-guide/', '/privacy-policy/', '/gallery/', '/blog/', '/services/', '/vendor-partners/', '/blog/what-is-biohazard-cleanup/', '/vehicle-interior-deep-cleaning/']) {
      await pg.goto(BASE + u);
      // Scroll-reveal content starts transparent until scrolled into view; audit the final, revealed state.
      await pg.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('is-in')));
      await pg.waitForTimeout(1300);
      await pg.addScriptTag({ content: axeSrc });
      const r = await pg.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })).violations.map(v => `${v.id}(${v.nodes.length}): ${v.nodes[0].target.join(' ')}`));
      check(`axe ${u} @${w}`, r.length === 0, r.join(' ; '));
    }
    await pg.close();
  }
  await b.close();
  console.log(out.join('\n'));
})();
