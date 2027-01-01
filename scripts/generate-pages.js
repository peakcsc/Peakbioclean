#!/usr/bin/env node
/* Generates every public page of peakbioclean.com (homepage included) plus sitemap.xml.
   Run: node scripts/generate-pages.js
   Data:   scripts/site-data.json (service list + base copy), scripts/service-content.js (groups,
           detailed service sections), scripts/blog-data.js, scripts/blog-posts-dec2026.js, scripts/partner-pages-data.js
   Assets: assets/css/site.css and assets/js/site.js are hand-written and linked with a content hash.
   lastmod: scripts/lastmod.json stores a hash of each page's <main> content; a page's lastmod and
            "Updated" label only change when that content actually changes. */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
// Cache-busting version for the favicon set (changes whenever the icon artwork changes).
const FAVICON_V = require('crypto').createHash('md5').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'assets/logo/favicon-180.png'))).digest('hex').slice(0, 8);
const DOMAIN = 'https://peakbioclean.com';
const PHONE_DISPLAY = '(407) 758-0682';
const PHONE_TEL = '+14077580682';
const EMAIL = 'info@peakbioclean.com';
const FACEBOOK = 'https://www.facebook.com/Peakbioclean';
const INSTAGRAM = 'https://www.instagram.com/peakbioclean';
const BRAND = 'Peak Bio Clean';
const DESCRIPTOR = 'Biohazard Cleanup & Specialty Cleaning';
const SUPPORT_LINE = 'Professional, discreet cleanup for homes, businesses and vehicles throughout South Florida.';
const OWNER = 'Parker Peak';
const EXPERIENCE = '6+ years';
const OWNER_PHOTO = { src: '/assets/photos/thumbs/parker-peak.webp', alt: 'Parker Peak, owner of Peak Bio Clean, wearing a half-face respirator', w: 600, h: 750 };
// Owner-stated training. Agency logos (OSHA, EPA, Florida DOH) are deliberately not shown: they are government
// marks and displaying them implies endorsement. Training badges are shown as images; the rest as text.
const CREDENTIALS = [
  { img: '/assets/certs/bloodborne.webp', w: 240, h: 240, label: 'Bloodborne Pathogens Trained' },
  { img: '/assets/certs/hazwoper.webp', w: 240, h: 119, label: 'HAZWOPER Training' },
  { label: 'OSHA safety training', sub: 'Worker safety standards' },
  { label: 'EPA-registered disinfectants', sub: 'Used per label directions' },
  { label: 'Florida DOH biomedical waste rules', sub: 'Proper packaging and disposal' }
];
function credentialsHtml(heading) {
  const items = CREDENTIALS;
  return `<div class="creds">
  ${heading ? `<h2 class="h3">${heading}</h2>` : ''}
  <ul class="creds-list">${items.map(c => c.img
    ? `<li class="cred cred--img"><img src="${c.img}" alt="${esc(c.label)}" width="${c.w}" height="${c.h}" loading="lazy" decoding="async" /></li>`
    : `<li class="cred"><strong>${esc(c.label)}</strong><span>${esc(c.sub)}</span></li>`).join('')}</ul>
</div>`;
}

// Flip to true once the owner confirms the scheduled vehicle interior service is ready to sell.
// While false the page is written to docs/redesign/staging/ (noindex) and is not linked or in the sitemap.
const VEHICLE_INTERIOR_LIVE = true;

const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'site-data.json'), 'utf8'));
const SERVICES = data.SERVICES; // [ [name, slug], ... ]
const SVC = data.SVC;           // slug -> {title, sub, intros[], incl[]}
const COUNTIES = data.COUNTIES; // [ 'Broward', 'Miami-Dade', 'Palm Beach' ]
const SC = require('./service-content.js');

function isLive(slug) { return slug !== 'vehicle-interior-deep-cleaning' || VEHICLE_INTERIOR_LIVE; }
const GROUPS = SC.GROUPS.map(g => ({ ...g, slugs: g.slugs.filter(isLive), featured: g.featured.filter(isLive) }));
const GROUP_OF = {};
GROUPS.forEach(g => g.slugs.forEach(s => { GROUP_OF[s] = g; }));
if (VEHICLE_INTERIOR_LIVE) SVC['vehicle-interior-deep-cleaning'] = SC.VEHICLE_INTERIOR;
function svcName(slug) { return SC.SHORT[slug] || (SVC[slug] && SVC[slug].title) || slug; }
function svcCard(slug) { return SC.CARD[slug] || (SVC[slug] && SVC[slug].sub) || ''; }

function countySlug(c) { return c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-county'; }

const CITIES = [
  { name: 'Fort Lauderdale', slug: 'fort-lauderdale', county: 'Broward', note: 'As Broward’s county seat, Fort Lauderdale mixes beachfront and Intracoastal high-rise condos with older single-family neighborhoods, so building management and HOA coordination are often part of the job.' },
  { name: 'Hollywood', slug: 'hollywood', county: 'Broward', note: 'Hollywood sits between Fort Lauderdale and Miami, with beachfront condos, rentals, and established single-family neighborhoods.' },
  { name: 'Pembroke Pines', slug: 'pembroke-pines', county: 'Broward', note: 'Pembroke Pines is one of Broward’s largest cities, with large residential communities and 55+ neighborhoods where adult children often coordinate help from out of town.' },
  { name: 'Miramar', slug: 'miramar', county: 'Broward', note: 'Miramar, in southwest Broward on the Miami-Dade line, includes residential neighborhoods as well as office and commercial parks.' },
  { name: 'Coral Springs', slug: 'coral-springs', county: 'Broward', note: 'Coral Springs, in northwest Broward, is mostly family neighborhoods and HOA communities, plus local businesses and offices.' },
  { name: 'Davie', slug: 'davie', county: 'Broward', note: 'Davie ranges from ranch and equestrian properties to apartments and college campuses in central Broward.' },
  { name: 'Plantation', slug: 'plantation', county: 'Broward', note: 'Plantation, in central Broward, includes established residential neighborhoods, apartments, and commercial corridors.' },
  { name: 'Miami', slug: 'miami', county: 'Miami-Dade', note: 'Miami’s mix of high-rise condos, apartments, older homes, and businesses means access, parking, and building rules often shape how a cleanup is scheduled.' },
  { name: 'Hialeah', slug: 'hialeah', county: 'Miami-Dade', note: 'Hialeah is one of Miami-Dade’s largest cities, with dense residential neighborhoods and industrial and warehouse areas.' },
  { name: 'Doral', slug: 'doral', county: 'Miami-Dade', note: 'Doral, west of Miami International Airport, combines warehouses and logistics businesses with newer residential communities.' },
  { name: 'Miami Beach', slug: 'miami-beach', county: 'Miami-Dade', note: 'Miami Beach is largely condos, hotels, and rentals, where discretion with building staff, guests, and neighbors matters.' },
  { name: 'Homestead', slug: 'homestead', county: 'Miami-Dade', note: 'Homestead, in south Miami-Dade, includes single-family neighborhoods, rural and agricultural properties, and growing new communities.' },
  { name: 'West Palm Beach', slug: 'west-palm-beach', county: 'Palm Beach', note: 'West Palm Beach, the Palm Beach County seat, has downtown condos, historic neighborhoods, and many rental properties.' },
  { name: 'Boca Raton', slug: 'boca-raton', county: 'Palm Beach', note: 'Boca Raton has many condos, 55+ communities, and seasonal residents, so a situation is sometimes discovered after a home has been closed up for a while.' },
  { name: 'Delray Beach', slug: 'delray-beach', county: 'Palm Beach', note: 'Delray Beach includes coastal condos, older single-family neighborhoods, and rental properties between Boca Raton and Boynton Beach.' }
];

const COUNTY_INFO = {
  'Broward': {
    intro: 'Broward County runs from Hallandale Beach and Pembroke Pines in the south to Deerfield Beach and Parkland in the north, and from the beach to the western suburbs along the Everglades.',
    others: ['Pompano Beach', 'Deerfield Beach', 'Sunrise', 'Tamarac', 'Margate', 'Coconut Creek', 'Lauderhill', 'Weston', 'Hallandale Beach', 'Dania Beach', 'Oakland Park', 'Cooper City', 'Wilton Manors', 'Lighthouse Point', 'Parkland', 'North Lauderdale', 'Southwest Ranches']
  },
  'Miami-Dade': {
    intro: 'Miami-Dade County stretches from Aventura and Miami Gardens in the north to Homestead and Florida City in the south, including the beach communities and the western suburbs.',
    others: ['Coral Gables', 'Kendall', 'Miami Gardens', 'North Miami', 'North Miami Beach', 'Aventura', 'Sunny Isles Beach', 'Cutler Bay', 'Palmetto Bay', 'Pinecrest', 'South Miami', 'Miami Lakes', 'Sweetwater', 'Key Biscayne', 'Opa-locka', 'Florida City']
  },
  'Palm Beach': {
    intro: 'Palm Beach County runs from Boca Raton in the south to Jupiter and Tequesta in the north, and west to Wellington and the Glades communities.',
    others: ['Boynton Beach', 'Lake Worth Beach', 'Jupiter', 'Palm Beach Gardens', 'Wellington', 'Royal Palm Beach', 'Greenacres', 'Riviera Beach', 'Lantana', 'Palm Beach', 'North Palm Beach', 'Juno Beach', 'Tequesta', 'Palm Springs', 'Belle Glade']
  }
};

// Services that have a page for each city (15 cities x 11 services = 165 pages, unchanged URLs).
const CITY_SERVICE_SLUGS = [
  'biohazard-cleanup', 'crime-scene-cleanup', 'unattended-death-cleanup', 'biohazard-waste-disposal',
  'suicide-cleanup', 'decomposition-cleanup', 'blood-cleanup', 'hoarding-cleanup',
  'vehicle-cleanup', 'mold-remediation', 'water-damage-cleanup'
];

// Search-friendly titles for blog posts whose headline is longer than ~60 characters.
const BLOG_SEO_TITLES = {
  'does-insurance-cover-crime-scene-cleanup': 'Does Insurance Cover Crime Scene Cleanup in Florida?',
  'what-happens-after-an-unattended-death': 'What Happens After an Unattended Death: Family Guide',
  'hoarding-disorder-signs-and-cleanup': 'Hoarding Disorder: Signs and What Cleanup Involves',
  'commercial-steam-cleaning-carpet-extraction-guide': 'Commercial Steam Cleaning & Carpet Extraction Guide',
  'what-does-hoarding-cleanup-really-look-like-photos': 'What Hoarding Cleanup Really Looks Like (Real Photos)',
  'what-equipment-do-professional-biohazard-cleaners-use': 'What Equipment Do Biohazard Cleaners Use?',
  'commercial-fire-damage-cleanup-what-to-expect': 'Commercial Fire Damage Cleanup: What to Expect',
  'professional-vehicle-interior-cleaning-what-to-expect': 'Vehicle Interior Decontamination: What It Involves',
  'how-to-remove-allergens-from-your-car': 'How to Remove Allergens From Your Car',
  'commercial-steam-cleaning-for-businesses': 'Commercial Steam Cleaning for Businesses',
  'what-is-hot-water-carpet-extraction': 'What Is Hot-Water Carpet Extraction?',
  'how-to-get-smoke-smell-out-of-a-car': 'How to Get Smoke Smell Out of a Car'
};
// Picks the first candidate title that fits in 60 characters (falls back to the last one).
function fitTitle(...cands) { return cands.find(t => t.length <= 60) || cands[cands.length - 1]; }

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function brandTitle(base, suffix, max) {
  max = max || 60;
  const full = `${base} ${suffix || '| ' + BRAND}`;
  return full.length <= max ? full : base;
}
// Trims a meta description to <=158 chars at a word boundary.
// Descriptions are never chopped to a fixed length (that produced endings like "Call (407)…").
// Long or incomplete copy is reported at build time instead; see checkDescription().
function metaDesc(s) { return String(s).replace(/\s+/g, ' ').trim(); }
// Reviewed search descriptions, keyed by canonical path: [description as previously generated, replacement].
// The replacement is used only while the page still generates the earlier text, so newer copy is never overwritten.
const META_DESCRIPTIONS = require('./meta-descriptions.json');
const decodeEntities = t => String(t).replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
// Page-specific sections (heading, two paragraphs, labeled link), keyed by canonical path.
const PAGE_SECTIONS = require('./page-sections.json');
function pageSectionHtml(urlPath) {
  const x = PAGE_SECTIONS[urlPath];
  if (!x) return '';
  const ext = /^https?:/.test(x.href);
  return `<h2>${esc(x.heading)}</h2>
      ${x.paragraphs.map(t => `<p>${esc(t)}</p>`).join('\n      ')}
      <p><a href="${esc(x.href)}"${ext ? ' rel="noopener"' : ''}>${esc(x.linkText)}</a></p>
      `;
}
const DESC_REPORT = { replaced: [], alreadyCurrent: [], conflicts: [], warnings: [] };
function resolveDescription(urlPath, generated) {
  const entry = META_DESCRIPTIONS[urlPath];
  const norm = t => decodeEntities(t).replace(/\s+/g, ' ').trim();
  const g = norm(generated);
  if (entry) {
    const [before, after] = entry.map(norm);
    // Earlier builds cut long text and added an ellipsis; treat that cut version as the same baseline text.
    const wasBaseline = g === before || (before.endsWith('…') && g.startsWith(before.slice(0, -1).replace(/[\s,;:—-]+$/, '')));
    if (g === after) { DESC_REPORT.alreadyCurrent.push(urlPath); return after; }
    if (wasBaseline) { DESC_REPORT.replaced.push(urlPath); return after; }
    DESC_REPORT.conflicts.push(urlPath);
  }
  return g;
}
function checkDescription(urlPath, d) {
  if (d.length > 160) DESC_REPORT.warnings.push(`${urlPath}: description is ${d.length} characters (over 160)`);
  if (/…$|\.\.\.$/.test(d)) DESC_REPORT.warnings.push(`${urlPath}: description ends with an ellipsis`);
  if (/Call(\s*\(\d{3}\)?)?\s*$/.test(d)) DESC_REPORT.warnings.push(`${urlPath}: description ends mid call-to-action`);
}
function lower(t) { return t.toLowerCase().replace('covid-19', 'COVID-19'); }

const TODAY = new Date().toISOString().slice(0, 10);
function monthLabel(iso) {
  return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' });
}
function formatDate(iso) {
  return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}
function fileHash(rel) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 10);
}
const CSS_V = fileHash('assets/css/site.css');
const JS_V = fileHash('assets/js/site.js');
const REFRESH_CSS_V = fileHash('assets/visual-refresh/refresh.css');
const REFRESH_JS_V = fileHash('assets/visual-refresh/refresh.js');

// ---------------- lastmod manifest ----------------
const MANIFEST_PATH = path.join(__dirname, 'lastmod.json');
const manifest = fs.existsSync(MANIFEST_PATH) ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) : {};
const newManifest = {};
const UPDATED_TOKEN = '%%UPDATED%%';
const LOCAL_SECTIONS = require('./local-intent-sections.js');
function resolveLastmod(urlPath, mainHtml, seedDate) {
  const hash = crypto.createHash('sha256').update(mainHtml).digest('hex').slice(0, 16);
  const prev = manifest[urlPath];
  let lastmod;
  if (prev && prev.hash === hash) lastmod = prev.lastmod;
  else if (!prev && seedDate) lastmod = seedDate;
  else lastmod = TODAY;
  if (seedDate && lastmod < seedDate) lastmod = seedDate;
  newManifest[urlPath] = { hash, lastmod };
  return lastmod;
}

// ---------------- JSON-LD helpers ----------------
const ORG_ID = DOMAIN + '/#business';
function breadcrumbJsonLd(crumbs) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, url], i) => {
      const item = { '@type': 'ListItem', position: i + 1, name };
      if (url) item.item = url;
      return item;
    })
  };
}
function faqJsonLd(qa) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
  };
}
const AREA_SERVED = COUNTIES.map(c => ({ '@type': 'AdministrativeArea', name: `${c} County, FL` }));
function serviceJsonLd(name, description, url, areaServed) {
  return {
    '@context': 'https://schema.org', '@type': 'Service', name, serviceType: name, description, url,
    provider: { '@type': 'LocalBusiness', '@id': ORG_ID, name: BRAND, telephone: PHONE_TEL, url: DOMAIN + '/' },
    areaServed: areaServed || AREA_SERVED
  };
}

// ---------------- Icons ----------------
const VI_ICON = {
  steam: '<path d="M7 21h10"/><path d="M8 17h8l1-5H7z"/><path d="M9 9c0-1.5 1.5-1.5 1.5-3S9 4.5 9 3"/><path d="M13 9c0-1.5 1.5-1.5 1.5-3S13 4.5 13 3"/>',
  water: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 002.5 2.5"/>',
  paw: '<circle cx="6.5" cy="10" r="1.8"/><circle cx="10" cy="6.5" r="1.8"/><circle cx="14" cy="6.5" r="1.8"/><circle cx="17.5" cy="10" r="1.8"/><path d="M12 12c-2.8 0-5 2.6-5 4.8 0 1.6 1.4 2.2 2.6 2.2 1 0 1.5-.5 2.4-.5s1.4.5 2.4.5c1.2 0 2.6-.6 2.6-2.2 0-2.2-2.2-4.8-5-4.8z"/>',
  wind: '<path d="M3 8h11a3 3 0 10-3-3"/><path d="M3 12h15a3 3 0 11-3 3"/><path d="M3 16h7"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
  seat: '<path d="M8 3h5a2 2 0 012 2v7H8z"/><path d="M6 12h11l1 5H6z"/><path d="M8 17v4M16 17v4"/>',
  car: '<path d="M5 16l1.5-5a2 2 0 012-1.5h7a2 2 0 012 1.5L19 16"/><rect x="3" y="16" width="18" height="4" rx="1.5"/><circle cx="7" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'
};
const viIcon = k => `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${VI_ICON[k]}</svg>`;
const ICON = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.9.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.9.07s-3.63 0-4.9-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 01-1.38-.9 3.7 3.7 0 01-.9-1.38c-.16-.43-.36-1.06-.41-2.23C2.2 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41C8.4 2.2 8.8 2.2 12 2.2zm0 3.6a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zm0 10.2a4 4 0 110-8 4 4 0 010 8zm6.4-10.4a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z"/></svg>'
};

function callBtn(loc, cls, label) {
  return `<a href="tel:${PHONE_TEL}" class="btn ${cls || 'btn-primary'}" data-call="${loc}">${ICON.phone}${label || 'Call ' + PHONE_DISPLAY}</a>`;
}

// ---------------- Header / footer ----------------
function navDropdownGroup(g, max) {
  const items = g.slugs.slice(0, max || g.slugs.length);
  return `<ul>${items.map(s => `<li><a href="/${s}/">${esc(svcName(s))}</a></li>`).join('')}</ul>`;
}
function header() {
  const em = GROUPS.find(g => g.key === 'emergency');
  const sp = GROUPS.find(g => g.key === 'specialty');
  const pr = GROUPS.find(g => g.key === 'property');
  return `<a class="skip-link" href="#main">Skip to main content</a>
<div class="utility-bar" role="region" aria-label="Phone and service area">
  <div class="container">
    <span>24/7 phone line: <a href="tel:${PHONE_TEL}" data-call="utility">${PHONE_DISPLAY}</a></span>
    <span class="ub-areas">Serving Broward, Miami-Dade &amp; Palm Beach counties</span>
  </div>
</div>
<header class="site-header">
  <div class="container nav">
    <a href="/" class="brand" aria-label="${BRAND} home"><img src="/assets/logo/logo-color-2.png" alt="${BRAND}" width="165" height="46" /></a>
    <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="navMenu"><span class="nav-toggle-bars" aria-hidden="true"></span>Menu</button>
    <nav class="nav-menu" id="navMenu" aria-label="Main">
      <ul class="nav-list">
        <li class="has-dropdown"><button type="button" class="nav-label" aria-expanded="false" aria-controls="dd-services">Services<span class="caret" aria-hidden="true"></span></button>
          <div class="dropdown dropdown--wide" id="dd-services">
            <div><h2 class="dd-head">${esc(em.name)}</h2>${navDropdownGroup(em, 9)}</div>
            <div><h2 class="dd-head">${esc(sp.name)}</h2>${navDropdownGroup(sp, 9)}</div>
            <div><h2 class="dd-head">${esc(pr.name)}</h2><ul>${['water-damage-cleanup', 'mold-remediation', 'fire-damage-cleanup', 'smoke-damage-cleanup', 'water-removal'].map(s => `<li><a href="/${s}/">${esc(svcName(s))}</a></li>`).join('')}</ul>
              <p class="mt-1"><a class="dd-all" href="/services/">All services</a></p></div>
          </div>
        </li>
        <li class="has-dropdown"><button type="button" class="nav-label" aria-expanded="false" aria-controls="dd-areas">Service Areas<span class="caret" aria-hidden="true"></span></button>
          <div class="dropdown" id="dd-areas"><ul>
            ${COUNTIES.map(c => `<li><a href="/${countySlug(c)}/">${esc(c)} County</a></li>`).join('')}
            <li><a class="dd-all" href="/service-areas/">All service areas &amp; cities</a></li>
          </ul></div>
        </li>
        <li><a href="/insurance-and-cost/">Insurance &amp; Cost</a></li>
        <li><a href="/about/">About</a></li>
        <li class="has-dropdown"><button type="button" class="nav-label" aria-expanded="false" aria-controls="dd-resources">Resources<span class="caret" aria-hidden="true"></span></button>
          <div class="dropdown" id="dd-resources"><ul>
            <li><a href="/help-guide/">What to Do First: Help Guide</a></li>
            <li><a href="/gallery/">Photo Gallery</a></li>
            <li><a href="/blog/">Blog</a></li>
            <li><a href="/vendor-partners/">Referral Partners</a></li>
          </ul></div>
        </li>
        <li><a href="/contact/">Contact</a></li>
      </ul>
    </nav>
    ${callBtn('header', 'btn-primary header-call', PHONE_DISPLAY)}
  </div>
</header>`;
}

function footer() {
  const em = GROUPS.find(g => g.key === 'emergency');
  const sp = GROUPS.find(g => g.key === 'specialty');
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <a href="/" class="footer-logo" aria-label="${BRAND} home"><img src="/assets/logo/logo-white-2.png" alt="${BRAND}" width="186" height="52" loading="lazy" /></a>
        <p><strong style="color:#fff">${DESCRIPTOR}</strong><br />${SUPPORT_LINE}</p>
        <p class="footer-contact mt-1"><a href="tel:${PHONE_TEL}" data-call="footer">${PHONE_DISPLAY}</a><br /><a href="mailto:${EMAIL}">${EMAIL}</a></p>
        <div class="social">
          <a href="${FACEBOOK}" target="_blank" rel="noopener" aria-label="${BRAND} on Facebook">${ICON.fb}</a>
          <a href="${INSTAGRAM}" target="_blank" rel="noopener" aria-label="${BRAND} on Instagram">${ICON.ig}</a>
        </div>
      </div>
      <div>
        <h2>${esc(em.name)}</h2>
        <ul>${em.featured.map(s => `<li><a href="/${s}/">${esc(svcName(s))}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h2>${esc(sp.name)}</h2>
        <ul>${sp.featured.map(s => `<li><a href="/${s}/">${esc(svcName(s))}</a></li>`).join('')}</ul>
        <h2 class="mt-1">Restoration</h2>
        <ul>${GROUPS.find(g => g.key === 'property').featured.map(s => `<li><a href="/${s}/">${esc(svcName(s))}</a></li>`).join('')}<li><a href="/services/">All services</a></li></ul>
      </div>
      <div>
        <h2>Company</h2>
        <ul>
          <li><a href="/about/">About Peak Bio Clean</a></li>
          <li><a href="/contact/">Contact</a></li>
          <li><a href="/service-areas/">Service Areas</a></li>
          ${COUNTIES.map(c => `<li><a href="/${countySlug(c)}/">${esc(c)} County</a></li>`).join('')}
          <li><a href="/insurance-and-cost/">Insurance &amp; Cost</a></li>
          <li><a href="/help-guide/">Help Guide</a></li>
          <li><a href="/gallery/">Photo Gallery</a></li>
          <li><a href="/blog/">Blog</a></li>
          <li><a href="/vendor-partners/">Referral Partners</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© ${new Date().getFullYear()} ${BRAND}. ${DESCRIPTOR} in South Florida.</p>
      <p><a href="/privacy-policy/">Privacy Policy</a></p>
    </div>
  </div>
</footer>`;
}

// ---------------- Lead form ----------------
function leadForm({ heading, intro, preset, location, headingTag, idPrefix, formLabel }) {
  const h = headingTag || 'h2';
  const P = idPrefix || 'lf';
  const headId = P === 'lf' ? 'estimate-heading' : P + '-heading';
  return `<div class="lead-form-wrap" data-form-wrap>
  <${h} id="${headId}">${esc(heading || 'Get an Assessment')}</${h}>
  <p class="form-intro">${esc(intro || 'Just your name and number. That’s all we need, and we’ll reach out the way you prefer. If it’s urgent, call ' + PHONE_DISPLAY + ' anytime.')}</p>
  <form class="lead-form" action="/api/contact" method="post" novalidate ${formLabel ? `aria-label="${esc(formLabel)}"` : `aria-labelledby="${headId}"`} data-lead-form>
    <div class="form-row">
      <div class="field"><label for="${P}-name">Your name</label><input type="text" id="${P}-name" name="name" autocomplete="name" required maxlength="80" aria-describedby="${P}-name-err" /><p class="field-error" id="${P}-name-err"></p></div>
      <div class="field"><label for="${P}-phone">Phone number</label><input type="tel" id="${P}-phone" name="phone" autocomplete="tel" inputmode="tel" required maxlength="25" aria-describedby="${P}-phone-err" /><p class="field-error" id="${P}-phone-err"></p></div>
    </div>
    <fieldset class="field">
      <legend>How would you like us to contact you?</legend>
      <div class="radio-group">
        <label><input type="radio" name="preferredContact" value="Call" checked /> Call me</label>
        <label><input type="radio" name="preferredContact" value="Text" /> Text me</label>
      </div>
    </fieldset>
    <div class="hp-field" aria-hidden="true"><label for="${P}-website">Leave this field empty</label><input type="text" id="${P}-website" name="website" tabindex="-1" autocomplete="off" /></div>
    <input type="hidden" name="formLocation" value="${esc(location || 'page')}" />
    <input type="hidden" name="service" value="${preset ? esc(svcName(preset)) : ''}" />
    <input type="hidden" name="page" value="" />
    <input type="hidden" name="utm" value="" />
    <button type="submit" class="btn btn-primary btn-block">Request a call or text</button>
    <p class="form-privacy">No need to explain anything here. We’ll talk it through privately when we reach you. See our <a href="/privacy-policy/">privacy policy</a>.</p>
    <div class="form-status" role="status" aria-live="polite"></div>
  </form>
</div>`;
}

// ---------------- Page shell ----------------
const sitemapUrls = [];
function pageShell({ title, description, canonical, bodyHtml, jsonLd, breadcrumb, robots, ogImage, estimateHref, visualRefresh }) {
  ogImage = ogImage || DOMAIN + '/og-image.png';
  const ld = [...(jsonLd || []), breadcrumb ? breadcrumbJsonLd(breadcrumb) : null].filter(Boolean)
    .map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n');
  const est = estimateHref || '/contact/#estimate';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="robots" content="${robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}" />
<link rel="canonical" href="${canonical}" />
<meta name="theme-color" content="#0B1F33" />
<link rel="icon" href="/favicon.ico?v=${FAVICON_V}" sizes="48x48" />
<link rel="icon" type="image/png" sizes="32x32" href="/assets/logo/favicon-32.png?v=${FAVICON_V}" />
<link rel="icon" type="image/png" sizes="96x96" href="/assets/logo/favicon-96.png?v=${FAVICON_V}" />
<link rel="apple-touch-icon" href="/assets/logo/favicon-180.png?v=${FAVICON_V}" />
<meta property="og:site_name" content="${BRAND}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="en_US" />
<meta property="og:url" content="${canonical}" />
<meta property="og:image" content="${ogImage}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${ogImage}" />
<link rel="stylesheet" href="/assets/css/site.css?v=${CSS_V}" />
${ld}${visualRefresh ? `\n<link rel="stylesheet" href="/assets/visual-refresh/refresh.css?v=${REFRESH_CSS_V}">` : ''}
</head>
<body>
${header()}
<main id="main">
${bodyHtml}
</main>
${footer()}
<div class="mobile-bar" role="region" aria-label="Quick contact">
  <a href="tel:${PHONE_TEL}" class="mb-call" data-call="mobile_bar">${ICON.phone}Call 24/7</a>
  <a href="${est}" class="mb-estimate">Get an Assessment</a>
</div>
<script src="/assets/js/site.js?v=${JS_V}" defer></script>${visualRefresh ? `\n<script defer src="/assets/visual-refresh/refresh.js?v=${REFRESH_JS_V}"></script>` : ''}
</body>
</html>
`;
}

// Writes a page, resolving its lastmod from the <main> content hash.
function writePage(urlPath, opts, sitemap) {
  if (opts.description != null && !/noindex/.test(opts.robots || '')) {
    const description = resolveDescription(urlPath, opts.description);
    checkDescription(urlPath, description);
    opts = { ...opts, description };
  }
  const local = LOCAL_SECTIONS[urlPath];
  if (local) {
    const at = opts.bodyHtml.indexOf(local.before);
    if (at < 0) throw new Error('Local section anchor missing on ' + urlPath);
    opts = { ...opts, bodyHtml: opts.bodyHtml.slice(0, at) + local.html + '\n      ' + opts.bodyHtml.slice(at) };
  }
  const probe = pageShell({ ...opts });
  const main = probe.slice(probe.indexOf('<main id="main">'), probe.indexOf('</main>'));
  const lastmod = resolveLastmod(urlPath, main, sitemap && sitemap.seedDate);
  const html = probe.split(UPDATED_TOKEN).join(monthLabel(lastmod)).split('%%LASTMOD_ISO%%').join(lastmod);
  const outDir = path.join(ROOT, opts.outDir || urlPath);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  if (sitemap) sitemapUrls.push({ loc: DOMAIN + urlPath, lastmod });
}

function pageHero({ crumbs, eyebrow, h1, lead, ctas, ctaLabel, updated }) {
  const trail = crumbs.map(([n, u], i) => i === crumbs.length - 1
    ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${u}">${esc(n)}</a></li>`).join('');
  return `<section class="page-hero on-dark">
  <div class="container">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${trail}</ol></nav>
    ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
    <h1>${h1}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
    ${ctas === false ? '' : `<div class="btn-row">${callBtn('hero', 'btn-primary', 'Call Now')}<a href="${ctas || '#estimate'}" class="btn btn-light">${ctaLabel || 'Get an Assessment'}</a></div>`}
    ${updated ? `<p class="updated">Updated ${UPDATED_TOKEN}</p>` : ''}
  </div>
</section>`;
}
function crumbsLd(crumbs) { return crumbs.map(([n, u], i) => [n, i === crumbs.length - 1 ? null : DOMAIN + u]); }

function faqHtml(qa) {
  return `<div class="faq">${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><div><p>${esc(a)}</p></div></details>`).join('')}</div>`;
}
function stepsHtml(steps, row) {
  return `<ol class="steps${row ? ' steps--row' : ''}">${steps.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join('')}</ol>`;
}
function sideCallCard(title, text) {
  return `<div class="side-card">
  <h2 class="h3">${esc(title || 'Need help now?')}</h2>
  <p class="muted">${esc(text || 'Our phone line is answered 24/7, including holidays.')}</p>
  ${callBtn('sidebar')}
  <a href="#estimate" class="btn btn-outline">Get an Assessment</a>
</div>`;
}
function estimateSection(opts) {
  return `<section class="section section--soft" id="estimate" aria-labelledby="estimate-heading">
  <div class="container">
    <div class="with-sidebar">
      ${leadForm(opts)}
      <aside class="sidebar" aria-label="Other ways to reach us">
        <div class="side-card">
          <h2 class="h3">Prefer to talk?</h2>
          <p class="muted">Call any time, day or night. You’ll talk with our team, not a call center.</p>
          ${callBtn('estimate_section')}
          <p class="small mt-1">Email: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
        </div>
        <div class="side-card">
          <h2 class="h3">What happens next</h2>
          <ol class="dot-list small"><li>We call you back to understand the situation.</li><li>We assess the property, by phone and then on site.</li><li>You get a written scope and estimate before any work begins.</li></ol>
        </div>
      </aside>
    </div>
  </div>
</section>`;
}
function relatedCards(slugs) {
  return `<div class="grid-2">${slugs.filter(s => SVC[s] && isLive(s)).map(s => `<a class="card card-link" href="/${s}/"><h3>${esc(svcName(s))}</h3><p>${esc(svcCard(s))}</p></a>`).join('')}</div>`;
}

const COST_FACTORS = [
  'How large the affected area is and how many rooms or surfaces are involved',
  'Which materials are affected — hard surfaces can often be cleaned; porous materials like carpet pad and drywall may need removal',
  'How much time has passed before cleanup',
  'How much contaminated material needs to be packaged and disposed of',
  'Access and logistics, such as high-rise buildings, parking, or after-hours work'
];
const GENERIC_PROCESS = [
  ['Call or send a request', 'Tell us what you need help with and where the property is.'],
  ['Assessment', 'We assess the situation, by phone first and then on site.'],
  ['Written scope and estimate', 'You approve a clear scope and price before work begins.'],
  ['Cleanup', 'Our team completes the work discreetly and safely.'],
  ['Final walkthrough', 'We review the results with you and provide documentation for your records.']
];
const IMAGES = {
  'vehicle-cleanup': null // no confirmed Peak vehicle photos yet (owner confirmed the old vehicle-cleaning.webp was not theirs; removed)
};

// Real job-site photos (owner-supplied).
const PHOTO = (p, alt) => ({ src: `/assets/photos/${p}`, thumb: `/assets/photos/thumbs/${p}`, alt });
const GALLERIES = {
  'hoarding-cleanup': [
    PHOTO('hoarding/property-a-1.webp', 'Cluttered room at a hoarding cleanup job before work began'),
    PHOTO('hoarding/property-a-2.webp', 'Kitchen counter covered in items before a hoarding clean-out'),
    PHOTO('hoarding/property-a-3.webp', 'Bedroom filled with boxes before a hoarding clean-out'),
    PHOTO('hoarding/property-a-4.webp', 'Stacked boxes and packages at a hoarding cleanup job'),
    PHOTO('hoarding/property-a-5.webp', 'Kitchen packed with boxes before cleanup'),
    PHOTO('hoarding/property-a-6.webp', 'Living area piled with belongings before cleanup'),
    PHOTO('hoarding/property-a-7.webp', 'Bathtub with heavy buildup before deep cleaning'),
    PHOTO('hoarding/property-a-8.webp', 'Bathroom floor before deep cleaning'),
    PHOTO('hoarding/property-a-9.webp', 'Bathroom sink before deep cleaning'),
    PHOTO('hoarding/property-a-10.webp', 'Cluttered bathroom floor before cleanup'),
    PHOTO('hoarding/property-b-1.webp', 'Bedroom with piled belongings at a second hoarding job'),
    PHOTO('hoarding/property-b-2.webp', 'Hallway and bookshelves full of items before cleanup'),
    PHOTO('hoarding/property-b-3.webp', 'Bedroom with cluttered bed and floor before cleanup'),
    PHOTO('hoarding/property-b-4.webp', 'Doorway blocked by items before a clean-out'),
    PHOTO('hoarding/property-b-5.webp', 'Hallway closet packed with items'),
    PHOTO('hoarding/property-b-6.webp', 'Bedroom corner filled with belongings'),
    PHOTO('hoarding/property-b-7.webp', 'Living room covered in clutter before cleanup'),
    PHOTO('hoarding/property-b-8.webp', 'Den packed with furniture and boxes')
  ],
  'biohazard-waste-disposal': [
    PHOTO('equipment/kit-flatlay-1.webp', 'Protective equipment, waste bags, and disinfectants laid out before a job'),
    PHOTO('equipment/kit-flatlay-2.webp', 'Decontamination supplies staged on plastic sheeting'),
    PHOTO('equipment/kit-flatlay-3.webp', 'Gloves, respirators, and spray bottles ready for a biohazard job'),
    PHOTO('equipment/kit-flatlay-4.webp', 'Waste bags and protective equipment staged outside a job site'),
    PHOTO('equipment/service-van-interior.webp', 'Inside the Peak Bio Clean service van with labeled biohazard waste containers')
  ],
  'fire-damage-cleanup': [
    PHOTO('commercial/warehouse-debris-1.webp', 'Collapsed racking and debris inside a fire-damaged warehouse'),
    PHOTO('commercial/warehouse-debris-2.webp', 'Fire-damaged warehouse interior before debris removal'),
    PHOTO('commercial/warehouse-debris-3.webp', 'Burned structural debris piled for removal')
  ]
};
GALLERIES['biohazard-cleanup'] = GALLERIES['biohazard-waste-disposal'].slice(0, 4);
GALLERIES['gross-filth-cleanup'] = GALLERIES['hoarding-cleanup'].slice(6, 10);
const GALLERY_CATEGORIES = [
  { key: 'hoarding', label: 'Hoarding Cleanup', href: '/hoarding-cleanup/', items: GALLERIES['hoarding-cleanup'] },
  { key: 'equipment', label: 'Equipment & Supplies', href: '/biohazard-cleanup/', items: GALLERIES['biohazard-waste-disposal'] },
  { key: 'commercial', label: 'Fire & Commercial Debris', href: '/fire-damage-cleanup/', items: GALLERIES['fire-damage-cleanup'] }
];
function jobGallery(items) {
  return `<div class="job-gallery">${items.map(g => `<figure><img src="${g.thumb}" alt="${esc(g.alt)}" width="640" height="480" loading="lazy" decoding="async" /></figure>`).join('')}</div>`;
}

// ============================= HOMEPAGE =============================
{
  const em = GROUPS.find(g => g.key === 'emergency');
  const sp = GROUPS.find(g => g.key === 'specialty');
  const pr = GROUPS.find(g => g.key === 'property');
  const homeFaq = [
    ['What areas does Peak Bio Clean serve?', 'We serve Broward, Miami-Dade, and Palm Beach counties in South Florida, including Fort Lauderdale, Miami, West Palm Beach, Boca Raton, Hollywood, Hialeah, and the surrounding cities.'],
    ['Are you available 24 hours a day?', 'Yes. Our phone line is answered 24 hours a day, 7 days a week, including holidays. When you call, we’ll give you a realistic arrival estimate for your location.'],
    ['Will my insurance cover the cleanup?', 'It depends on your policy and what happened. Some homeowners, renters, auto, and commercial policies cover certain cleanup costs; others don’t. Only your insurer can confirm coverage. We provide a written scope, photos, and an itemized invoice to support your claim.'],
    ['How much does cleanup cost?', 'Every situation is different. Price depends on the size of the affected area, the materials involved, how much time has passed, and disposal needs. You get a written estimate before any work begins.'],
    ['Is your service discreet?', 'Yes. We arrive in unmarked vehicles, keep details confidential, and only discuss the job with people you authorize.'],
    ['Should I try to clean it up myself first?', 'Please don’t. Blood and other bodily fluids can carry infectious diseases. Keep the area closed off, keep children and pets away, and let a trained team handle it.']
  ];
  const svcCards = g => g.featured.map(s => `<a class="card card-link" href="/${s}/"><h3>${esc(svcName(s))}</h3><p>${esc(svcCard(s))}</p><span class="more">Learn more</span></a>`).join('');
  // Homepage photo strip: mixes the three galleries so the loop never shows two similar shots in a row.
  const gH = GALLERIES['hoarding-cleanup'], gE = GALLERIES['biohazard-waste-disposal'], gC = GALLERIES['fire-damage-cleanup'];
  const homePhotos = [gE[4], gH[16], gE[0], gC[1], gH[0], gE[3], gC[0], gH[11], gE[1], gH[6], gC[2], gH[13], gE[2], gH[2]].filter(Boolean);
  const HERO_SLIDES = [
    { name: 'equipment', alt: 'Respirators, PPE, sprayers and a HEPA vacuum staged before a Peak Bio Clean biohazard job' },
    { name: 'van', alt: 'Biohazard waste containers loaded in the back of the Peak Bio Clean service van' },
    { name: 'equipment-outdoor', alt: 'Biohazard bags, sprayers, a protective suit and gloves laid out outdoors before a Peak Bio Clean job' },
    { name: 'hoarding', alt: 'A cluttered living room before a Peak Bio Clean hoarding clean-out' }
  ];
  const heroSlide = (sl, i) => {
    const b = `/assets/photos/hero/${sl.name}`;
    const first = i === 0;
    const a = (k) => first ? k : `data-${k}`;
    return `<picture class="hero-slide${first ? ' is-active' : ''}"${first ? '' : ' aria-hidden="true"'}>
      <source media="(max-width: 767px)" ${a('srcset')}="${b}-m640.webp 640w, ${b}-m1080.webp 1080w" sizes="100vw" type="image/webp" />
      <img ${a('src')}="${b}-d1280.webp" ${a('srcset')}="${b}-d1280.webp 1280w, ${b}-d1920.webp 1920w" sizes="100vw" alt="${sl.alt}" width="1920" height="1080"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" />
    </picture>`;
  };
  const bodyHtml = `
<section class="hero hero--slides on-dark" aria-label="Peak Bio Clean">
  <div class="hero-slides" data-hero-slides>
    ${HERO_SLIDES.map((sl, i) => heroSlide(sl, i)).join('\n    ')}
  </div>
  <div class="hero-shade" aria-hidden="true"></div>
  <div class="container hero-content">
   <div class="hero-main">
    <p class="eyebrow">South Florida · Phone answered 24/7</p>
    <h1>Biohazard Cleanup &amp; Specialty Cleaning in South Florida</h1>
    <p class="lead">${SUPPORT_LINE}</p>
    <div class="btn-row">
      ${callBtn('hero', 'btn-primary', 'Call Now')}
      <a href="#hero-form" class="btn btn-light">Get an Assessment</a>
    </div>
    <ul class="hero-points">
      <li>${ICON.check}<span>Written estimate before any work begins</span></li>
      <li>${ICON.check}<span>Unmarked vehicles and complete confidentiality</span></li>
      <li>${ICON.check}<span>Owner-operated by ${OWNER}</span></li>
    </ul>
   </div>
  </div>
  <button type="button" class="hero-toggle" data-hero-toggle aria-pressed="false" aria-label="Pause slideshow" hidden>
    <svg class="i-pause" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>
    <svg class="i-play" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7 5v14l12-7z"/></svg>
  </button>
</section>

<section class="hero-form-band" aria-label="Quick assessment request">
  <div class="container hero-form" id="hero-form">
    ${leadForm({ heading: 'Get an Assessment', headingTag: 'h2', idPrefix: 'hf', formLabel: 'Quick assessment request', location: 'home_hero', intro: 'Just your name and number. We’ll reach out the way you prefer.' })}
  </div>
</section>

<section class="pk-choice container" aria-labelledby="pk-choice-title">
  <div class="pk-choice-head"><h2 id="pk-choice-title">What do you need help with?</h2><a href="/help-guide/">Unsure where to start?</a></div>
  <div class="pk-list">
    <a href="/crime-scene-cleanup/"><b>Crime scene cleanup</b><span>After authorities release the property</span></a>
    <a href="/biohazard-cleanup/"><b>Biohazard cleanup</b><span>For a home, workplace or vehicle</span></a>
    <a href="/unattended-death-cleanup/"><b>Unattended death</b><span>Help arranging cleanup after a loss</span></a>
    <a href="/blood-cleanup/"><b>Blood cleanup</b><span>After an accident or injury</span></a>
  </div>
</section>

<section class="trust" aria-label="Certification">
  <ul class="container trust-cert">
    <li><img src="/assets/certs/iicrc-certified.webp" alt="IICRC Certified (Institute of Inspection Cleaning and Restoration Certification)" width="754" height="316" decoding="async" /></li>
    ${CREDENTIALS.filter(c => c.img).map(c => `<li><img src="${c.img}" alt="${esc(c.label)}" width="${c.w}" height="${c.h}" decoding="async" /></li>`).join('')}
  </ul>
</section>

<section class="section" aria-labelledby="services-heading">
  <div class="container">
    <div class="section-head">
      <p class="eyebrow">What we do</p>
      <h2 id="services-heading">Cleanup services</h2>
      <p class="lead">From urgent biohazard situations to specialty cleaning and water, mold, and fire restoration, we handle the work most people never expect to face.</p>
    </div>
    <div class="svc-group">
      <div class="svc-group-head"><div><span class="tag tag--red">Urgent · 24/7</span><h3 class="h2-sm">${esc(em.name)}</h3></div><p>${esc(em.blurb)}</p></div>
      <div class="grid-3">${svcCards(em)}</div>
      <p class="mt-1"><a href="/services/#emergency">All emergency cleanup services</a></p>
    </div>
    <div class="svc-group">
      <div class="svc-group-head"><div><span class="tag">Scheduled</span><h3 class="h2-sm">${esc(sp.name)}</h3></div><p>${esc(sp.blurb)}</p></div>
      <div class="grid-3">${svcCards(sp)}</div>
      <p class="mt-1"><a href="/services/#specialty">All specialty cleaning services</a></p>
    </div>
    <div class="svc-group">
      <div class="svc-group-head"><div><span class="tag">Restoration</span><h3 class="h2-sm">${esc(pr.name)}</h3></div><p>${esc(pr.blurb)}</p></div>
      <div class="grid-3">${svcCards(pr)}</div>
      <p class="mt-1"><a href="/services/#property">All restoration services</a></p>
    </div>
  </div>
</section>

<section class="section section--soft" aria-labelledby="why-heading">
  <div class="container">
    <div class="section-head">
      <p class="eyebrow">Why Peak Bio Clean</p>
      <h2 id="why-heading">Calm, careful help on a hard day</h2>
    </div>
    <div class="grid-4">
      <div class="card"><h3>Discreet and respectful</h3><p>Unmarked vehicles, quiet arrivals, and no details shared with anyone you haven’t authorized.</p></div>
      <div class="card"><h3>Clear scope first</h3><p>You see a written scope and estimate before work begins, so there are no surprises.</p></div>
      <div class="card"><h3>Done safely</h3><p>Protective equipment, EPA-registered disinfectants, and proper packaging and disposal of contaminated materials.</p></div>
      <div class="card"><h3>Help with paperwork</h3><p>Photos, a written scope, and an itemized invoice you can share with your insurer, landlord, or estate.</p></div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="how-heading">
  <div class="container">
    <div class="section-head">
      <p class="eyebrow">How it works</p>
      <h2 id="how-heading">What happens when you call</h2>
    </div>
    ${stepsHtml([
      ['You call or send a request', 'Day or night. We listen and explain the next steps.'],
      ['Assessment', 'We review the situation by phone, then on site.'],
      ['Written scope & estimate', 'You approve the plan and price before work starts.'],
      ['Cleanup', 'We remove, clean, disinfect, and deodorize as needed.'],
      ['Final walkthrough', 'We review the work with you and provide documentation.']
    ], true)}
  </div>
</section>

<section class="section section--soft" aria-labelledby="owner-heading">
  <div class="container split">
    <div>
      <p class="eyebrow">Who you’ll work with</p>
      <h2 id="owner-heading">Meet ${OWNER}</h2>
      <p>${BRAND} is owned and operated by ${OWNER}, who brings ${EXPERIENCE} of hands-on experience in biohazard cleanup, specialty cleaning, and restoration. When you call, you’re dealing with the people who will actually do the work, not a national call center that hands your job to whoever is available.</p>
      <p>Parker built Peak Bio Clean to give South Florida families, property managers, and businesses a straightforward, respectful option for the situations no one plans for.</p>
      <p class="mt-1"><a href="/about/" class="btn btn-outline">About Peak Bio Clean</a></p>
    </div>
    <figure>
      <img class="portrait" src="${OWNER_PHOTO.src}" alt="${OWNER_PHOTO.alt}" width="${OWNER_PHOTO.w}" height="${OWNER_PHOTO.h}" loading="lazy" decoding="async" />
    </figure>
  </div>
</section>

<section class="section section--marquee" aria-labelledby="gallery-heading">
  <div class="container marquee-head">
    <h2 id="gallery-heading">From Our Jobs</h2>
    <div class="marquee-controls">
      <button type="button" class="mq-btn" data-mq-prev aria-label="Previous photos"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" class="mq-btn" data-mq-toggle aria-pressed="false" aria-label="Pause scrolling photos" hidden><svg class="i-pause" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg><svg class="i-play" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7 5v14l12-7z"/></svg></button>
      <button type="button" class="mq-btn" data-mq-next aria-label="Next photos"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg></button>
    </div>
  </div>
  <div class="marquee" data-marquee role="region" aria-label="Photos from our jobs" tabindex="0">
    <ul class="marquee-track">
      ${homePhotos.map(p => `<li><img src="${p.thumb}" alt="${esc(p.alt)}" width="640" height="480" loading="lazy" decoding="async" draggable="false" /><span class="mq-cap" aria-hidden="true">${esc(p.alt)}</span></li>`).join('\n      ')}
      ${homePhotos.map(p => `<li aria-hidden="true" data-mq-clone><img src="${p.thumb}" alt="" width="640" height="480" loading="lazy" decoding="async" draggable="false" /><span class="mq-cap">${esc(p.alt)}</span></li>`).join('\n      ')}
    </ul>
  </div>
  <div class="container"><p class="mt-1"><a href="/gallery/">View the photo gallery</a></p></div>
</section>

<section class="section section--soft" aria-labelledby="insurance-heading">
  <div class="container split">
    <div>
      <p class="eyebrow">Insurance &amp; cost</p>
      <h2 id="insurance-heading">Straight answers about cost</h2>
      <p>Some homeowners, renters, auto, and commercial policies cover certain cleanup costs; others don’t. Only your insurer can confirm what your policy covers. What we can do is give you a written estimate up front and documentation that supports your claim.</p>
      <p class="mt-1"><a href="/insurance-and-cost/" class="btn btn-outline">How insurance and pricing work</a></p>
    </div>
    <ul class="check-list">
      <li>Written estimate before any work begins</li>
      <li>Photos and a detailed scope of work for your records</li>
      <li>Itemized invoice you can submit to your insurer</li>
      <li>We can talk with your adjuster if you’d like us to</li>
    </ul>
  </div>
</section>

<section class="pk-areas container" aria-labelledby="areas-heading"><p class="eyebrow">Service areas</p><h2 id="areas-heading">Find cleanup help in your city</h2><div class="pk-counties">
${COUNTIES.map(c => `<div><h3><a href="/${countySlug(c)}/">${esc(c)} County</a></h3>
${CITIES.filter(x => x.county === c).map(x => `<div class="pk-town"><b>${esc(x.name)}</b>
<a aria-label="Crime scene cleanup in ${esc(x.name)}" href="/crime-scene-cleanup-${x.slug}/">Crime scene <span aria-hidden="true">↗</span></a>
<a aria-label="Biohazard cleanup in ${esc(x.name)}" href="/biohazard-cleanup-${x.slug}/">Biohazard <span aria-hidden="true">↗</span></a>
</div>`).join('\n')}
</div>`).join('\n')}
</div><p class="mt-1"><a href="/service-areas/">All service areas and services</a></p></section>

<section class="section section--soft" aria-labelledby="faq-heading">
  <div class="container container--narrow">
    <div class="section-head"><p class="eyebrow">FAQ</p><h2 id="faq-heading">Common questions</h2></div>
    ${faqHtml(homeFaq)}
    <p class="mt-1"><a href="/help-guide/">Read our guide: what to do first</a></p>
  </div>
</section>

${estimateSection({ location: 'home', heading: 'Get an Assessment', intro: 'Just your name and number. That’s all we need, and we’ll reach out the way you prefer. If it’s urgent, call ' + PHONE_DISPLAY + ' anytime.' })}
`;
  const business = {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': ORG_ID,
    name: BRAND, url: DOMAIN + '/', telephone: PHONE_TEL, email: EMAIL,
    logo: DOMAIN + '/assets/logo/logo-color-2.png', image: DOMAIN + '/og-image.png',
    description: `${DESCRIPTOR}. ${SUPPORT_LINE}`,
    areaServed: AREA_SERVED,
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' },
    founder: { '@type': 'Person', name: OWNER, jobTitle: 'Owner', image: DOMAIN + OWNER_PHOTO.src },
    sameAs: [FACEBOOK, INSTAGRAM],
    knowsAbout: ['Biohazard cleanup', 'Crime scene cleanup', 'Trauma cleanup', 'Unattended death cleanup', 'Hoarding cleanup', 'Odor removal', 'Water damage restoration', 'Mold remediation', 'Fire damage restoration']
  };
  const website = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': DOMAIN + '/#website', name: BRAND, url: DOMAIN + '/', publisher: { '@id': ORG_ID } };
  writePage('/', {
    title: 'Crime Scene & Biohazard Cleanup in South Florida | Peak Bio Clean',
    description: 'Call Peak Bio Clean 24/7 at (407) 758-0682 for discreet crime scene and biohazard cleanup in Broward, Miami-Dade and Palm Beach counties.',
    canonical: DOMAIN + '/', bodyHtml, jsonLd: [business, website, faqJsonLd(homeFaq)], estimateHref: '#hero-form', visualRefresh: true, outDir: '/'
  }, { seedDate: null });
}

// ============================= SERVICE PAGES =============================
function servicePage(slug, d, opts) {
  opts = opts || {};
  const det = SC.DETAIL[slug] || (slug === 'vehicle-interior-deep-cleaning' ? SC.VEHICLE_INTERIOR : {});
  const g = GROUP_OF[slug] || GROUPS[1];
  const urlPath = `/${slug}/`;
  const canonical = DOMAIN + urlPath;
  const name = d.title;
  const title = fitTitle(`${name} in South Florida | ${BRAND}`, `${name} in South Florida`, `${svcName(slug)} | ${BRAND}`, `${name} | ${BRAND}`, name);
  const description = metaDesc(`${d.sub} Serving Broward, Miami-Dade & Palm Beach. Available 24/7. Call ${PHONE_DISPLAY}.`);
  const crumbs = [['Home', '/'], ['Services', '/services/'], [name, urlPath]];
  const isEmergency = g.key === 'emergency';
  const isProperty = g.key === 'property' && !SC.CONFIRMED_PROPERTY.includes(slug);
  const faqs = [...(det.faqs || []),
    [`How much does ${lower(name)} cost?`, `It depends on the size of the affected area, the materials involved, how much time has passed, and disposal needs. We give you a written estimate before any work begins.`],
    [`Do you offer ${lower(name)} near me?`, `We serve Broward, Miami-Dade, and Palm Beach counties, including Fort Lauderdale, Miami, West Palm Beach, Boca Raton, Hollywood, and the surrounding cities. Call ${PHONE_DISPLAY} to confirm availability for your address.`]
  ];
  const limits = det.limits || [
    'Work begins only after you approve a written scope and estimate.',
    isEmergency ? 'We do not enter a scene until authorities have released it.' : 'Some materials cannot be saved and may need to be removed instead of cleaned; we’ll explain why.',
    'Construction, electrical, and plumbing repairs are handled by licensed contractors; we can coordinate with yours.'
  ];
  const related = (det.related || g.slugs.filter(s => s !== slug).slice(0, 4)).filter(s => s !== slug);
  const gallery = GALLERIES[slug];
  const cityLinks = CITY_SERVICE_SLUGS.includes(slug)
    ? `<h2>${esc(name)} by city</h2><ul class="pill-row">${CITIES.map(c => `<li><a class="pill" href="/${slug}-${c.slug}/">${esc(c.name)}</a></li>`).join('')}</ul>` : '';
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: g.name, h1: `${esc(name)} in South Florida`, lead: `${esc(d.sub)} Serving Broward, Miami-Dade, and Palm Beach counties${isEmergency ? ', 24/7' : ''}.`, updated: true })}
<section class="section">
  <div class="container with-sidebar">
    <div class="prose">
      ${d.intros.map(p => `<p>${esc(p)}</p>`).join('\n      ')}
      ${isEmergency ? `<div class="notice notice--warn"><strong>For your safety:</strong> please don’t try to clean blood or other bodily fluids yourself. Keep the area closed off and keep children and pets away. If anyone is hurt or in danger, call 911 first.</div>` : ''}
      ${isProperty ? `<div class="notice">Every water, mold, and property-damage job is different. We’ll confirm whether the job is a fit, what’s included, and any testing or licensing requirements for your situation before work begins.</div>` : ''}
      ${pageSectionHtml(urlPath)}${det.situations ? `<h2>When to call us</h2><ul class="check-list">${det.situations.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      <h2>What’s included</h2>
      <ul class="check-list">${(det.incl || d.incl).map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <h2>What’s not included</h2>
      <ul>${limits.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      ${det.expect ? `<h2>What to expect</h2><p>${esc(det.expect)}</p>` : ''}
      <h2>Our process</h2>
      ${stepsHtml(det.process || GENERIC_PROCESS)}
      ${gallery ? `<h2>From our job sites</h2><p class="muted">Real photos from Peak Bio Clean jobs.</p>${jobGallery(gallery)}` : ''}
      <h2>Cost and insurance</h2>
      <p>We give you a written estimate before work begins. The main things that affect price:</p>
      <ul>${COST_FACTORS.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      <p>Some insurance policies cover certain cleanup costs and others don’t; only your insurer can confirm coverage. We provide photos, a written scope, and an itemized invoice to support a claim. <a href="/insurance-and-cost/">Learn how insurance and pricing work</a>.</p>
      <h2>Frequently asked questions</h2>
      ${faqHtml(faqs)}
      <h2>Where we provide ${esc(lower(name))}</h2>
      <p>We serve all of ${COUNTIES.map(c => `<a href="/${countySlug(c)}/">${esc(c)} County</a>`).join(', ').replace(/, ([^,]*)$/, ', and $1')}.</p>
      ${cityLinks}
      ${related.length ? `<h2>Related services</h2>${relatedCards(related)}` : ''}
    </div>
    <aside class="sidebar" aria-label="Contact options">
      ${sideCallCard()}
      <div class="side-card"><h2 class="h3">${esc(g.name)}</h2><ul class="dot-list small">${g.slugs.filter(s => s !== slug).slice(0, 8).map(s => `<li><a href="/${s}/">${esc(svcName(s))}</a></li>`).join('')}</ul><a href="/services/" class="small">All services</a></div>
    </aside>
  </div>
</section>
${estimateSection({ preset: slug, location: 'service:' + slug, heading: `Request a ${name} Estimate`.replace('a A', 'an A').replace('a U', 'an U').replace('a O', 'an O').replace('a I', 'an I').replace('a E', 'an E') })}
`;
  writePage(urlPath, {
    title, description, canonical, bodyHtml, outDir: opts.outDir, robots: opts.robots,
    jsonLd: [serviceJsonLd(name, d.sub, canonical), faqJsonLd(faqs)],
    breadcrumb: crumbsLd(crumbs), estimateHref: '#estimate'
  }, opts.noSitemap ? null : {});
}
SERVICES.forEach(([, slug]) => { if (SVC[slug]) servicePage(slug, SVC[slug]); });
// ============================= VEHICLE INTERIOR (dedicated layout) =============================
function vehicleInteriorPage() {
  const d = SC.VEHICLE_INTERIOR, slug = 'vehicle-interior-deep-cleaning';
  const urlPath = `/${slug}/`, canonical = DOMAIN + urlPath;
  const crumbs = [['Home', '/'], ['Services', '/services/'], [d.title, urlPath]];
  const cell = v => v === true ? `<td class="yes">${ICON.check}<span class="visually-hidden">Yes</span></td>` : v === false ? '<td class="no">No</td>' : `<td>${esc(v)}</td>`;
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'Vehicle interior deep cleaning', h1: esc(d.h1), lead: esc(d.lead), ctas: '#estimate', ctaLabel: 'Get a Vehicle Quote', updated: true })}
<section class="section">
  <div class="container with-sidebar">
    <div class="prose">
      ${d.intros.map(p => `<p>${esc(p).replace('see vehicle biohazard cleanup instead', 'see <a href="/vehicle-cleanup/">vehicle biohazard cleanup</a> instead')}</p>`).join('\n      ')}
      <h2>What our deep interior clean covers</h2>
      <ul class="feature-grid">${d.features.map(([k, t, x]) => `<li>${viIcon(k)}<h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join('')}</ul>
      <h2>Mobile interior cleaning or drop-off</h2>
      <div class="grid-2 mode-cards">
        <div class="card">${viIcon('home')}<h3>Mobile: we come to you</h3><p>We clean the interior at your home or workplace in Broward, Miami-Dade, or Palm Beach County.</p></div>
        <div class="card">${viIcon('car')}<h3>Drop-off</h3><p>Prefer to drop the vehicle off? We will set a time and let you know when it is ready.</p></div>
      </div>
      <h2>Deep interior clean vs. a regular car detail</h2>
      <div class="table-wrap"><table class="compare">
        <thead><tr><th scope="col">What gets done</th><th scope="col">Typical basic detail</th><th scope="col">Peak Bio Clean deep clean</th></tr></thead>
        <tbody>${d.compare.map(([t, a, b]) => `<tr><th scope="row">${esc(t)}</th>${cell(a)}${cell(b)}</tr>`).join('')}</tbody>
      </table></div>
      <p class="small muted">Basic detail packages vary from shop to shop; this compares what is commonly included.</p>
      <h2>Who books an interior deep clean</h2>
      <ul class="check-list">${d.situations.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h2>Everything that’s included</h2>
      <ul class="check-list">${d.incl.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h2>How it works</h2>
      ${stepsHtml(d.process)}
      <h2>How much does car interior deep cleaning cost?</h2>
      <p>Every vehicle is quoted individually, so you only pay for what your interior needs. The main things that affect price:</p>
      <ul><li>Vehicle size (car, SUV, truck, or minivan)</li><li>Overall condition and how long since the last deep clean</li><li>Amount of pet hair, staining, and odor</li><li>Leather or fabric seats, and mobile service or drop-off</li></ul>
      <p>You get a clear quote before any work begins. <a href="#estimate">Request a quote</a> or call <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a>; a few photos of the interior help us quote faster.</p>
      <h2>What we can’t promise</h2>
      <ul>${d.limits.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h2>Frequently asked questions</h2>
      ${faqHtml(d.faqs)}
      <h2>Car interior cleaning across South Florida</h2>
      <p>We provide mobile and drop-off interior deep cleaning throughout ${COUNTIES.map(c => `<a href="/${countySlug(c)}/">${esc(c)} County</a>`).join(', ').replace(/, ([^,]*)$/, ', and $1')}, including ${CITIES.map(c => esc(c.name)).join(', ').replace(/, ([^,]*)$/, ', and $1')}.</p>
      <h2>Helpful reading</h2>
      <ul>
        <li><a href="/blog/how-to-get-smoke-smell-out-of-a-car/">How to get smoke smell out of a car</a></li>
        <li><a href="/blog/how-to-remove-allergens-from-your-car/">How to remove allergens from your car</a></li>
      </ul>
      <h2>Related services</h2>
      ${relatedCards(d.related)}
    </div>
    <aside class="sidebar" aria-label="Contact options">
      ${sideCallCard('Get a vehicle quote', 'Mobile or drop-off. Send a few photos for a faster quote.')}
    </aside>
  </div>
</section>
${estimateSection({ preset: slug, location: 'service:' + slug, heading: 'Request a Vehicle Interior Quote' })}
`;
  const service = Object.assign(serviceJsonLd(d.title, d.sub, canonical), {
    serviceType: 'Car interior detailing and deep cleaning',
    alternateName: ['Car interior detailing', 'Interior car cleaning', 'Car upholstery cleaning', 'Mobile interior detailing'],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Vehicle interior deep cleaning', itemListElement: d.features.map(([, t]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t } })) }
  });
  writePage(urlPath, {
    title: d.seoTitle, description: d.metaDescription, canonical, bodyHtml,
    jsonLd: [service, faqJsonLd(d.faqs)],
    breadcrumb: crumbsLd(crumbs), estimateHref: '#estimate'
  }, {});
}
if (VEHICLE_INTERIOR_LIVE) vehicleInteriorPage();

// ============================= ALL SERVICES =============================
{
  const crumbs = [['Home', '/'], ['Services', '/services/']];
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'All services', h1: 'Biohazard Cleanup &amp; Specialty Cleaning Services', lead: SUPPORT_LINE })}
<section class="section">
  <div class="container">
    ${GROUPS.map(g => `<div class="svc-group" id="${g.key}">
      <div class="svc-group-head"><h2>${esc(g.name)}</h2><p>${esc(g.blurb)}</p></div>
      <div class="grid-3">${g.slugs.map(s => `<a class="card card-link" href="/${s}/"><h3>${esc(svcName(s))}</h3><p>${esc(svcCard(s))}</p></a>`).join('')}</div>
    </div>`).join('')}
  </div>
</section>
${estimateSection({ location: 'services' })}
`;
  writePage('/services/', {
    title: 'Cleanup Services: Biohazard & Specialty | Peak Bio Clean',
    description: 'Every cleanup service Peak Bio Clean offers in South Florida: emergency biohazard and trauma cleanup, specialty cleaning, and water, mold & property damage.',
    canonical: DOMAIN + '/services/', bodyHtml, breadcrumb: crumbsLd(crumbs), estimateHref: '#estimate',
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: GROUPS.flatMap(g => g.slugs).map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${DOMAIN}/${s}/`, name: svcName(s) })) }]
  }, {});
}

// ============================= SERVICE AREAS DIRECTORY =============================
{
  const crumbs = [['Home', '/'], ['Service Areas', '/service-areas/']];
  const cols = ['biohazard-cleanup', 'crime-scene-cleanup', 'unattended-death-cleanup', 'hoarding-cleanup', 'blood-cleanup', 'vehicle-cleanup'];
  const more = CITY_SERVICE_SLUGS.filter(s => !cols.includes(s));
  const table = `<div class="table-wrap"><table class="dir-table">
    <caption class="visually-hidden">Cleanup services available in each city</caption>
    <thead><tr><th scope="col">City</th><th scope="col">County</th><th scope="col">Services in this city</th></tr></thead>
    <tbody>${CITIES.map(c => `<tr><th scope="row">${esc(c.name)}</th><td><a href="/${countySlug(c.county)}/">${esc(c.county)}</a></td><td>${[...cols, ...more].map(s => `<a href="/${s}-${c.slug}/">${esc(svcName(s).replace(' Cleanup', '').replace(' & Removal', '').replace(' & Drying', ''))}</a>`).join(' ')}</td></tr>`).join('')}</tbody>
  </table></div>`;
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'Service areas', h1: 'Cleanup Services in Broward, Miami-Dade &amp; Palm Beach', lead: 'Peak Bio Clean serves homes, businesses, and vehicles throughout South Florida’s three most populated counties. Find your county or city below, or call to confirm service at your address.' })}
<section class="section">
  <div class="container">
    <div class="grid-3">
      ${COUNTIES.map(c => `<div class="card area-card"><h2 class="h3"><a href="/${countySlug(c)}/">${esc(c)} County</a></h2>
        <p class="small muted">${esc(COUNTY_INFO[c].intro)}</p>
        <ul class="mt-1">${CITIES.filter(x => x.county === c).map(x => `<li><a class="pill" href="/biohazard-cleanup-${x.slug}/">${esc(x.name)}</a></li>`).join('')}</ul>
        <p class="small mt-1"><strong>Also serving:</strong> ${esc(COUNTY_INFO[c].others.join(', '))}, and surrounding communities.</p></div>`).join('')}
    </div>
    <h2 class="mt-2">City and service directory</h2>
    <p class="muted">Each link goes to a page about that service in that city.</p>
    ${table}
    <p class="notice mt-2">Don’t see your city? We serve all of Broward, Miami-Dade, and Palm Beach counties. Call <a href="tel:${PHONE_TEL}" data-call="areas_notice">${PHONE_DISPLAY}</a> to confirm.</p>
  </div>
</section>
${estimateSection({ location: 'service-areas' })}
`;
  writePage('/service-areas/', {
    title: 'Service Areas: Broward, Miami-Dade & Palm Beach',
    description: 'Peak Bio Clean serves Broward, Miami-Dade, and Palm Beach counties. Browse cities and services, from Fort Lauderdale and Miami to Boca Raton.',
    canonical: DOMAIN + '/service-areas/', bodyHtml, breadcrumb: crumbsLd(crumbs), estimateHref: '#estimate'
  }, {});
}

// ============================= COUNTY PAGES =============================
COUNTIES.forEach(name => {
  const urlPath = `/${countySlug(name)}/`;
  const canonical = DOMAIN + urlPath;
  const info = COUNTY_INFO[name];
  const crumbs = [['Home', '/'], ['Service Areas', '/service-areas/'], [`${name} County`, urlPath]];
  const cities = CITIES.filter(c => c.county === name);
  const faqs = [
    [`Do you serve all of ${name} County?`, `Yes. We serve every city and community in ${name} County, including ${cities.map(c => c.name).join(', ')}, and ${info.others.slice(0, 3).join(', ')}.`],
    [`How quickly can you respond in ${name} County?`, `Our phone line is answered 24/7. When you call, we’ll give you a realistic arrival estimate based on your location and the time of day.`],
    [`Can you work with my condo association or property manager?`, `Yes. We regularly coordinate access, elevator reservations, parking, and scheduling with building managers, HOAs, and landlords, while keeping details confidential.`],
    [`Will insurance cover cleanup in ${name} County?`, `It depends on your policy and what happened. Only your insurer can confirm coverage. We provide photos, a written scope, and an itemized invoice to support a claim.`]
  ];
  const groupLinks = GROUPS.map(g => `<h3>${esc(g.name)}</h3><ul class="pill-row">${g.slugs.slice(0, 12).map(s => `<li><a class="pill" href="/${s}/">${esc(svcName(s))}</a></li>`).join('')}</ul>`).join('');
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: `${name} County, Florida`, h1: `Biohazard Cleanup &amp; Specialty Cleaning in ${esc(name)} County`, lead: `Discreet cleanup for homes, businesses, and vehicles throughout ${esc(name)} County. Phone answered 24/7.`, updated: true })}
<section class="section">
  <div class="container with-sidebar">
    <div class="prose">
      <p>${esc(info.intro)} ${BRAND} serves the whole county, from single-family homes to high-rise condos, rentals, offices, and commercial properties.</p>
      <p>Many of the calls we get in ${esc(name)} County come after a loved one passes away at home, after a crime or injury, or when a family member’s home has become unsafe. Others come from property managers, landlords, and businesses that need a unit or space made safe again. Heat and humidity can make these situations worse quickly, so it helps to call as soon as the property is released.</p>
      <h2>Cities we serve in ${esc(name)} County</h2>
      <div class="table-wrap"><table class="dir-table"><thead><tr><th scope="col">City</th><th scope="col">Popular services</th></tr></thead>
      <tbody>${cities.map(c => `<tr><th scope="row">${esc(c.name)}</th><td>${CITY_SERVICE_SLUGS.slice(0, 6).map(s => `<a href="/${s}-${c.slug}/">${esc(svcName(s))}</a>`).join(' ')}</td></tr>`).join('')}</tbody></table></div>
      <p class="mt-1"><strong>Also serving:</strong> ${esc(info.others.join(', '))}, and surrounding communities.</p>
      <h2>Services in ${esc(name)} County</h2>
      ${groupLinks}
      <h2>How it works</h2>
      ${stepsHtml(GENERIC_PROCESS)}
      <h2>Cost and insurance</h2>
      <p>You get a written estimate before work begins. Some insurance policies cover certain cleanup costs; only your insurer can confirm. <a href="/insurance-and-cost/">Learn how insurance and pricing work</a>.</p>
      <h2>Frequently asked questions</h2>
      ${faqHtml(faqs)}
      <h2>Other counties we serve</h2>
      <ul class="pill-row">${COUNTIES.filter(c => c !== name).map(c => `<li><a class="pill" href="/${countySlug(c)}/">${esc(c)} County</a></li>`).join('')}<li><a class="pill" href="/service-areas/">All service areas</a></li></ul>
    </div>
    <aside class="sidebar" aria-label="Contact options">${sideCallCard(`Need help in ${name} County?`)}</aside>
  </div>
</section>
${estimateSection({ location: 'county:' + name })}
`;
  writePage(urlPath, {
    title: brandTitle(`Biohazard Cleanup in ${name} County, FL`),
    description: metaDesc(`Biohazard, crime scene, unattended death, and hoarding cleanup in ${name} County, FL. Discreet and available 24/7. Call ${PHONE_DISPLAY}.`),
    canonical, bodyHtml, breadcrumb: crumbsLd(crumbs), estimateHref: '#estimate',
    jsonLd: [serviceJsonLd(`Biohazard cleanup and specialty cleaning in ${name} County`, `Biohazard cleanup and specialty cleaning for homes, businesses, and vehicles in ${name} County, Florida.`, canonical, { '@type': 'AdministrativeArea', name: `${name} County, FL` }), faqJsonLd(faqs)]
  }, {});
});

// ============================= CITY + SERVICE PAGES =============================
CITIES.forEach(city => {
  CITY_SERVICE_SLUGS.forEach(slug => {
    const d = SVC[slug];
    if (!d) return;
    const det = SC.DETAIL[slug] || {};
    const g = GROUP_OF[slug];
    const urlPath = `/${slug}-${city.slug}/`;
    const canonical = DOMAIN + urlPath;
    const name = d.title;
    const crumbs = [['Home', '/'], [name, `/${slug}/`], [city.name, urlPath]];
    const faqs = [
      [`Do you provide ${lower(name)} in ${city.name}?`, `Yes. We serve all of ${city.name} and the rest of ${city.county} County. Call ${PHONE_DISPLAY} to confirm availability for your address.`],
      [`How quickly can you get to ${city.name}?`, `Our phone line is answered 24/7. When you call, we’ll give you a realistic arrival estimate based on your location and the time of day.`],
      [`How much does ${lower(name)} cost in ${city.name}?`, `It depends on the size of the affected area, the materials involved, how much time has passed, and disposal needs. We give you a written estimate before any work begins.`],
      ...(det.faqs ? det.faqs.slice(0, 1) : [])
    ];
    const nearby = CITIES.filter(c => c.slug !== city.slug && c.county === city.county);
    const bodyHtml = `
${pageHero({ crumbs, eyebrow: `${city.name} · ${city.county} County`, h1: `${esc(name)} in ${esc(city.name)}, FL`, lead: `${esc(d.sub)} Serving ${esc(city.name)} and all of ${esc(city.county)} County${g && g.key === 'emergency' ? ', 24/7' : ''}.`, updated: true })}
<section class="section">
  <div class="container with-sidebar">
    <div class="prose">
      <p>${esc(d.intros[0])}</p>
      ${PAGE_SECTIONS[urlPath] ? '' : `<p>${esc(city.note)} We work around building rules and schedules and keep every job confidential.</p>`}
      ${g && g.key === 'emergency' ? `<div class="notice notice--warn"><strong>For your safety:</strong> please don’t try to clean blood or other bodily fluids yourself. If anyone is hurt or in danger, call 911 first.</div>` : ''}
      ${g && g.key === 'property' && !SC.CONFIRMED_PROPERTY.includes(slug) ? `<div class="notice">Every water, mold, and property-damage job is different. We’ll confirm scope and any testing or licensing requirements for your situation before work begins.</div>` : ''}
      ${pageSectionHtml(urlPath)}${det.situations ? `<h2>When ${esc(city.name)} residents call us</h2><ul class="check-list">${det.situations.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      <h2>What’s included</h2>
      <ul class="check-list">${d.incl.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <h2>How it works</h2>
      ${stepsHtml(det.process || GENERIC_PROCESS)}
      <h2>Cost and insurance</h2>
      <p>You get a written estimate before work begins. Price depends mainly on the size of the area, the materials affected, time elapsed, and disposal needs. Some insurance policies cover certain cleanup costs; only your insurer can confirm. <a href="/insurance-and-cost/">How insurance and pricing work</a>.</p>
      <h2>Frequently asked questions</h2>
      ${faqHtml(faqs)}
      <h2>Other services in ${esc(city.name)}</h2>
      <ul class="pill-row">${CITY_SERVICE_SLUGS.filter(s => s !== slug).map(s => `<li><a class="pill" href="/${s}-${city.slug}/">${esc(svcName(s))}</a></li>`).join('')}</ul>
      <h2>${esc(name)} near ${esc(city.name)}</h2>
      <ul class="pill-row">${nearby.map(c => `<li><a class="pill" href="/${slug}-${c.slug}/">${esc(c.name)}</a></li>`).join('')}<li><a class="pill" href="/${countySlug(city.county)}/">All of ${esc(city.county)} County</a></li></ul>
      <p>Learn more about our <a href="/${slug}/">${esc(lower(name))} service</a>.</p>
    </div>
    <aside class="sidebar" aria-label="Contact options">${sideCallCard(`Need help in ${city.name}?`)}</aside>
  </div>
</section>
${estimateSection({ preset: slug, location: `city:${slug}-${city.slug}` })}
`;
    writePage(urlPath, {
      title: fitTitle(`${name} in ${city.name}, FL | ${BRAND}`, `${name} in ${city.name}, FL`, `${name.replace(/^Compassionate & Discreet /, '')} in ${city.name}, FL`),
      description: metaDesc(`${name} in ${city.name}, FL. ${d.sub} Discreet, available 24/7. Call ${PHONE_DISPLAY}.`),
      canonical, bodyHtml, breadcrumb: crumbsLd(crumbs), estimateHref: '#estimate',
      jsonLd: [serviceJsonLd(`${name} in ${city.name}, FL`, d.sub, canonical, { '@type': 'City', name: `${city.name}, FL` }), faqJsonLd(faqs)]
    }, {});
  });
});

// ============================= BLOG =============================
const BLOG_EXTRA = require('./blog-enhancements.js');
const BLOG_POSTS = require('./blog-posts-dec2026.js').concat(require('./blog-data.js'))
  .map(p => Object.assign({}, p, BLOG_EXTRA[p.slug] || {}))
  .sort((a, b) => b.date.localeCompare(a.date));
const LASTMOD_TOKEN = '%%LASTMOD_ISO%%';
const slugId = t => t.replace(/&amp;/g, 'and').replace(/<[^>]+>/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const plainText = h => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
// Local block: links the post to the counties and, where city pages exist for the post's service, to those city pages.
function blogLocalHtml(svc) {
  const name = svc ? svcName(svc) : 'cleanup services';
  const hasCity = svc && CITY_SERVICE_SLUGS.includes(svc);
  const picks = ['fort-lauderdale', 'hollywood', 'pembroke-pines', 'coral-springs', 'miami', 'hialeah', 'miami-beach', 'boca-raton', 'delray-beach', 'west-palm-beach'];
  const cities = picks.map(sl => CITIES.find(c => c.slug === sl)).filter(Boolean)
    .map(c => hasCity ? `<a href="/${svc}-${c.slug}/">${esc(c.name)}</a>` : esc(c.name));
  const counties = COUNTIES.map(c => `<a href="/${countySlug(c)}/">${esc(c)} County</a>`);
  return `<h2 id="south-florida">${esc(name)} in South Florida</h2>
<p>Peak Bio Clean is a locally owned company serving homes, businesses, and vehicles across ${counties.slice(0, -1).join(', ')}, and ${counties[counties.length - 1]}, including ${cities.slice(0, -1).join(', ')}, and ${cities[cities.length - 1]}. ${svc ? `Learn more about our <a href="/${svc}/">${esc(name.toLowerCase())}</a> service, or call` : 'Call'} <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a>. Our phone line is answered 24/7.</p>`;
}
BLOG_POSTS.forEach(post => {
  const urlPath = `/blog/${post.slug}/`;
  const canonical = DOMAIN + urlPath;
  const crumbs = [['Home', '/'], ['Blog', '/blog/'], [post.title, urlPath]];
  const others = BLOG_POSTS.filter(p => p.slug !== post.slug)
    .map((p, i) => [p, (p.service && p.service === post.service ? 0 : p.category === post.category ? 1 : 2) * 1000 + i])
    .sort((x, y) => x[1] - y[1]).slice(0, 3).map(x => x[0]);
  // Give every h2 an id so the table of contents and search engines can link to sections.
  const toc = [];
  const body = post.bodyHtml.replace(/<h2>([\s\S]*?)<\/h2>/g, (m, t) => { const id = slugId(t); toc.push([id, t]); return `<h2 id="${id}">${t}</h2>`; });
  const svc = post.service;
  const faqs = post.faqs || [];
  if (faqs.length) toc.push(['faq', 'Frequently asked questions']);
  toc.push(['south-florida', `${svc ? esc(svcName(svc)) : 'Cleanup'} in South Florida`]);
  const firstImg = (post.bodyHtml.match(/<img[^>]+src="([^"]+)"/) || [])[1];
  const articleHtml = `
<p class="byline">By <a href="/about/">${OWNER}</a>, owner of ${BRAND} · IICRC certified · Updated ${UPDATED_TOKEN}</p>
${post.answer ? `<div class="quick-answer"><p class="qa-label">Quick answer</p><p>${esc(post.answer)}</p></div>` : ''}
${toc.length >= 4 ? `<nav class="toc" aria-label="In this article"><p class="toc-label">In this article</p><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></nav>` : ''}
${body}
${post.tip ? `<aside class="owner-tip" aria-label="Tip from the owner"><img src="${OWNER_PHOTO.src}" alt="" width="64" height="64" loading="lazy" decoding="async" /><div><p class="ot-label">Parker’s tip</p><p>${esc(post.tip)}</p></div></aside>` : ''}
${faqs.length ? `<h2 id="faq">Frequently asked questions</h2>\n<div class="blog-faq">${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</div>` : ''}
${blogLocalHtml(svc)}
<div class="author-box"><img src="${OWNER_PHOTO.src}" alt="${esc(OWNER_PHOTO.alt)}" width="96" height="120" loading="lazy" decoding="async" /><div><p class="ab-label">About the author</p><p><strong>${OWNER}</strong> is the owner and operator of ${BRAND}, an IICRC-certified cleaning company in South Florida trained in bloodborne pathogens and HAZWOPER safety. He handles biohazard, trauma, hoarding, and specialty deep cleaning across Broward, Miami-Dade, and Palm Beach counties. <a href="/about/">More about Parker</a>.</p></div></div>`;
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: `${post.category} · ${formatDate(post.date)}`, h1: esc(post.title), lead: esc(post.description), ctas: false })}
<section class="section">
  <div class="container with-sidebar">
    <article class="prose">${articleHtml}</article>
    <aside class="sidebar" aria-label="Related service and contact options">
      ${svc ? `<div class="side-card"><h2 class="h3">${esc(svcName(svc))}</h2><p class="muted">${esc(svcCard(svc))}</p><a href="/${svc}/" class="btn btn-primary">See the service</a></div>` : ''}
      <div class="side-card"><h2 class="h3">Need help now?</h2><p class="muted">Our phone line is answered 24/7.</p>${callBtn('blog_sidebar')}<a href="${svc ? `/${svc}/#estimate` : '/contact/#estimate'}" class="btn btn-outline">Get an Assessment</a></div>
    </aside>
  </div>
  <div class="container mt-2">
    <h2>Related articles</h2>
    <div class="grid-3">${others.map(p => `<a class="card card-link" href="/blog/${p.slug}/"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></a>`).join('')}</div>
  </div>
</section>
`;
  const seoTitle = post.seoTitle || BLOG_SEO_TITLES[post.slug] || post.title;
  const words = plainText(articleHtml).split(' ').length;
  const ld = [{
    '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': canonical + '#article',
    headline: post.title, description: post.description, inLanguage: 'en-US',
    image: firstImg ? DOMAIN + firstImg : DOMAIN + '/og-image.png',
    datePublished: post.date, dateModified: LASTMOD_TOKEN, mainEntityOfPage: canonical,
    articleSection: post.category, wordCount: words,
    author: { '@type': 'Person', name: OWNER, jobTitle: 'Owner', url: DOMAIN + '/about/', worksFor: { '@id': ORG_ID } },
    publisher: { '@type': 'Organization', '@id': ORG_ID, name: BRAND, url: DOMAIN + '/', logo: { '@type': 'ImageObject', url: DOMAIN + '/assets/logo/logo-color-2.png' } },
    ...(svc ? { about: { '@type': 'Service', name: svcName(svc), url: `${DOMAIN}/${svc}/`, provider: { '@id': ORG_ID }, areaServed: AREA_SERVED } } : {})
  }];
  if (faqs.length) ld.push(faqJsonLd(faqs));
  writePage(urlPath, {
    title: brandTitle(seoTitle, '| Peak Bio Clean'),
    description: metaDesc(post.description), canonical, bodyHtml, breadcrumb: crumbsLd(crumbs),
    jsonLd: ld
  }, { seedDate: post.date });
});
{
  const crumbs = [['Home', '/'], ['Blog', '/blog/']];
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'Resources', h1: 'The Peak Bio Clean Blog', lead: 'Plain-language answers from owner Parker Peak about biohazard and hoarding cleanup, insurance, and deep cleaning for homes and vehicles.', ctas: false })}
<section class="section"><div class="container"><div class="grid-3">${BLOG_POSTS.map(p => `<a class="card card-link" href="/blog/${p.slug}/"><p class="eyebrow">${esc(p.category)} · ${formatDate(p.date)}</p><h2 class="h3">${esc(p.title)}</h2><p>${esc(p.description)}</p></a>`).join('')}</div>
<p class="mt-2">New to this? Start with our <a href="/help-guide/">help guide: what to do first</a>.</p></div></section>
`;
  writePage('/blog/', {
    title: 'Blog: Cleanup Guides & Answers | Peak Bio Clean',
    description: 'South Florida cleanup guides: biohazard, crime scene, and hoarding cleanup, insurance, plus car interior deep cleaning, pet hair, odor, and carpet care.',
    canonical: DOMAIN + '/blog/', bodyHtml, breadcrumb: crumbsLd(crumbs)
  }, {});
}

// ============================= REFERRAL PARTNERS =============================
const PARTNERS = require('./partner-pages-data.js');
PARTNERS.forEach(p => {
  const urlPath = `/for/${p.slug}/`;
  const crumbs = [['Home', '/'], ['Referral Partners', '/vendor-partners/'], [p.h1Sub, urlPath]];
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: `For ${p.h1Sub}`, h1: esc(p.h1), lead: esc(p.lead), ctas: false })}
<section class="section">
  <div class="container with-sidebar">
    <div class="prose">
      ${p.body.map(x => `<p>${esc(x)}</p>`).join('')}
      <h2>${esc(p.listTitle)}</h2>
      <ul class="check-list">${p.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>
    <aside class="sidebar" aria-label="Contact options">
      <div class="side-card"><h2 class="h3">Let’s talk</h2><p class="muted">${esc(p.ctaNote)}</p>${callBtn('partner')}<a href="/contact/#estimate" class="btn btn-outline">Send a Message</a></div>
      <div class="side-card"><h2 class="h3">Vendor packet</h2><p class="muted">Services, contact details, and how to refer a job.</p><a href="/vendor-partners/" class="btn btn-outline">Partner Information</a></div>
    </aside>
  </div>
</section>
`;
  writePage(urlPath, {
    title: brandTitle(`${p.title} | Referral Partners`, '| Peak Bio Clean').length <= 60 ? brandTitle(`${p.title} | Referral Partners`, '| Peak Bio Clean') : brandTitle(p.title, '| Peak Bio Clean'),
    description: metaDesc(p.description), canonical: DOMAIN + urlPath, bodyHtml, breadcrumb: crumbsLd(crumbs)
  }, {});
});
{
  const crumbs = [['Home', '/'], ['Referral Partners', '/vendor-partners/']];
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'Referral partners', h1: 'Partner With Peak Bio Clean', lead: 'A direct line and clear documentation for the professionals who help families and property owners through hard situations.', ctas: false })}
<section class="section">
  <div class="container">
    <p class="lead">We work with property managers, funeral homes, law enforcement and victim advocates, hospice and senior-care teams, restoration companies, realtors and probate attorneys, and insurance professionals across South Florida.</p>
    <div class="grid-3 mt-2">${PARTNERS.map(p => `<a class="card card-link" href="/for/${p.slug}/"><h2 class="h3">${esc(p.h1Sub)}</h2><p>${esc(p.lead)}</p></a>`).join('')}</div>
    <h2 class="mt-2">What we can send for your vendor file</h2>
    <ul class="check-list">
      <li>Certificate of insurance and W-9 on request</li>
      <li>A one-page vendor packet with our services and direct line</li>
      <li>A 24/7 phone number answered by our team</li>
      <li>A written scope, photos, and an itemized invoice on every job</li>
    </ul>
    <div class="btn-row"><a href="/vendor-packet.pdf" class="btn btn-navy">Download Vendor Packet (PDF)</a>${callBtn('vendor_page', 'btn-outline')}</div>
  </div>
</section>
`;
  writePage('/vendor-partners/', {
    title: 'Referral Partners & Vendor Program | Peak Bio Clean',
    description: 'For property managers, funeral homes, law enforcement, hospice, restoration, and insurance professionals: add Peak Bio Clean to your vendor file.',
    canonical: DOMAIN + '/vendor-partners/', bodyHtml, breadcrumb: crumbsLd(crumbs)
  }, {});
}

// ============================= INSURANCE & COST =============================
{
  const crumbs = [['Home', '/'], ['Insurance & Cost', '/insurance-and-cost/']];
  const faqs = [
    ['Will my homeowners insurance pay for biohazard cleanup?', 'Sometimes. Some homeowners and renters policies cover cleanup after certain events; others exclude it or limit it. Only your insurer can confirm coverage, so we recommend calling them or your agent early.'],
    ['Do I have to pay before insurance pays?', 'Payment arrangements depend on the job and your insurer. We’ll explain the options before work begins, in writing.'],
    ['Can you give me a price over the phone?', 'We can often give a rough range by phone, but a firm estimate usually requires seeing the affected area. You’ll get it in writing before work begins.'],
    ['Who pays for cleanup after a crime?', 'Usually the property owner, sometimes with help from insurance. Florida’s Bureau of Victim Compensation, part of the Office of the Attorney General, may help eligible crime victims with certain costs. Eligibility rules and limits apply, so contact the program directly.'],
    ['Who pays when a tenant dies in a rental unit?', 'It depends on the lease, the landlord’s policy, and the estate. We work with landlords, property managers, and executors and can provide documentation to each party.']
  ];
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'Insurance & cost', h1: 'Cleanup Costs and Insurance, Explained', lead: 'We can’t promise that insurance will pay; every policy is different. What we can do is price the job clearly and give you documentation that supports a claim.', updated: true })}
<section class="section">
  <div class="container with-sidebar">
    <div class="prose">
      <h2>How cleanup is usually paid for</h2>
      <ul>
        <li><strong>Homeowners or renters insurance.</strong> Some policies cover cleanup after certain events, like a death or crime in the home. Others exclude it or limit it.</li>
        <li><strong>Auto insurance.</strong> Vehicle biohazard cleanup is sometimes covered under comprehensive coverage, depending on the policy.</li>
        <li><strong>Commercial and landlord policies.</strong> Businesses and property owners may have coverage under their own policies.</li>
        <li><strong>The estate.</strong> After a death, cleanup is often paid by the estate.</li>
        <li><strong>Crime victim compensation.</strong> Florida’s Bureau of Victim Compensation may help eligible crime victims with certain costs. It has its own eligibility rules, limits, and deadlines.</li>
        <li><strong>Out of pocket.</strong> Many hoarding, odor, and specialty cleaning jobs are paid directly.</li>
      </ul>
      <p>Only your insurer can tell you what your policy covers. Call them or your agent as early as you can and ask for a claim number.</p>
      ${pageSectionHtml('/insurance-and-cost/')}<h2>What affects the price</h2>
      <ul>${COST_FACTORS.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      <h2>What you’ll get from us</h2>
      <ul class="check-list">
        <li>A written scope of work and estimate before work begins</li>
        <li>Photos of the affected area before, during, and after cleanup</li>
        <li>An itemized invoice you can submit to your insurer or the estate</li>
        <li>Disposal records for contaminated materials, where applicable</li>
        <li>A phone call with your adjuster, if you’d like us to talk with them</li>
      </ul>
      <h2>Step by step</h2>
      ${stepsHtml([
        ['Call us', 'We talk through what happened and what you need.'],
        ['Call your insurer', 'Ask whether cleanup may be covered and get a claim number.'],
        ['Assessment and written estimate', 'You approve the scope and price before we start.'],
        ['Cleanup and documentation', 'We complete the work and send you the paperwork for your claim.']
      ])}
      <h2>Frequently asked questions</h2>
      ${faqHtml(faqs)}
    </div>
    <aside class="sidebar" aria-label="Contact options">${sideCallCard('Questions about cost?', 'Call any time. We’ll walk you through it honestly, with no pressure.')}</aside>
  </div>
</section>
${estimateSection({ location: 'insurance' })}
`;
  writePage('/insurance-and-cost/', {
    title: 'Insurance & Cost for Biohazard Cleanup | Peak Bio Clean',
    description: 'How biohazard and crime scene cleanup is priced and paid for in Florida: insurance, estates, victim compensation, and the documentation we provide.',
    canonical: DOMAIN + '/insurance-and-cost/', bodyHtml, breadcrumb: crumbsLd(crumbs), jsonLd: [faqJsonLd(faqs)], estimateHref: '#estimate'
  }, {});
}

// ============================= GALLERY =============================
{
  const crumbs = [['Home', '/'], ['Photo Gallery', '/gallery/']];
  const items = GALLERY_CATEGORIES.flatMap(c => c.items.map(it => ({ ...it, c })));
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'Our work', h1: 'Photos From Our Jobs', lead: 'Real photos from Peak Bio Clean jobs in South Florida. We never show anything graphic or identifying.', ctas: false })}
<section class="section">
  <div class="container">
    <div class="gallery-filters" role="group" aria-label="Filter photos">
      <button type="button" class="gallery-filter" data-filter="all" aria-pressed="true">All photos</button>
      ${GALLERY_CATEGORIES.map(c => `<button type="button" class="gallery-filter" data-filter="${c.key}" aria-pressed="false">${esc(c.label)}</button>`).join('')}
    </div>
    <div class="gallery-grid">${items.map(it => `<button type="button" class="gallery-item" data-cat="${it.c.key}" data-full="${it.src}" data-href="${it.c.href}" data-label="${esc(it.c.label)}"><img src="${it.thumb}" alt="${esc(it.alt)}" width="640" height="480" loading="lazy" decoding="async" /><span class="gallery-item-tag">${esc(it.c.label)}</span></button>`).join('')}</div>
  </div>
</section>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden>
  <button type="button" class="lightbox-close" aria-label="Close photo">&times;</button>
  <img src="" alt="" />
  <p></p>
  <a href="/" class="btn btn-primary">View this service</a>
</div>
`;
  writePage('/gallery/', {
    title: 'Photo Gallery: Real Cleanup Jobs | Peak Bio Clean',
    description: 'Real photos from Peak Bio Clean hoarding, biohazard, and fire-debris cleanup jobs in South Florida. No stock images.',
    canonical: DOMAIN + '/gallery/', bodyHtml, breadcrumb: crumbsLd(crumbs),
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'ImageGallery', name: 'Peak Bio Clean job photos', url: DOMAIN + '/gallery/', image: items.map(i => DOMAIN + i.src) }]
  }, {});
}

// ============================= ABOUT =============================
{
  const crumbs = [['Home', '/'], ['About', '/about/']];
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'About us', h1: 'About Peak Bio Clean', lead: `${DESCRIPTOR}. ${SUPPORT_LINE}`, ctas: '/contact/#estimate' })}
<section class="section">
  <div class="container with-sidebar">
    <div class="prose">
      <div class="owner-bio">
        <img class="portrait" src="${OWNER_PHOTO.src}" alt="${OWNER_PHOTO.alt}" width="${OWNER_PHOTO.w}" height="${OWNER_PHOTO.h}" />
        <div>
          <h2>Meet ${OWNER}, owner</h2>
          <p>${OWNER} founded ${BRAND} and runs it hands-on. With ${EXPERIENCE} of experience in biohazard cleanup, specialty cleaning, and restoration, he has worked through the situations most people hope they never face, and he knows how overwhelming they are for the families and property owners who call.</p>
          <p>His approach is simple: answer the phone, show up when promised, explain the work in plain language, and do it safely and completely. Parker is trained in bloodborne pathogens and HAZWOPER safety, and he treats every home, every business, and every person with the same discretion and respect he would want for his own family.</p>
          <p>When you call Peak Bio Clean, you deal directly with Parker and his team, not a national call center or a subcontractor you’ll never meet.</p>
        </div>
      </div>
      <h2>Owner-operated, South Florida based</h2>
      <p>${BRAND} provides biohazard cleanup, specialty cleaning, and water, mold, and fire restoration for homes, businesses, and vehicles across Broward, Miami-Dade, and Palm Beach counties.</p>
      <p>Most people call us on one of the worst days of their lives: after a loved one dies at home, after a crime or injury, after a leak or fire, or when a family member’s home has become unsafe. Our job is to take that work off their hands, do it properly, and treat them with patience and respect while we do it.</p>
      <h2>How we work</h2>
      <ul class="check-list">
        <li><strong>Discretion.</strong> Unmarked vehicles, quiet arrivals, and no details shared with anyone you haven’t authorized.</li>
        <li><strong>Clarity.</strong> A written scope and estimate before work begins, and honest answers about what can and can’t be saved.</li>
        <li><strong>Safety.</strong> Protective equipment, EPA-registered disinfectants used according to label directions, and proper packaging and disposal of contaminated materials.</li>
        <li><strong>Documentation.</strong> Photos, a written scope, and an itemized invoice for your insurer, landlord, or estate.</li>
      </ul>
      <h2>What we do</h2>
      <p>Our work falls into three groups. <strong>Emergency cleanup</strong> covers biohazard, crime scene, trauma, unattended death, and blood cleanup. <strong>Specialty cleaning</strong> covers hoarding clean-outs, odor removal, rodent and animal waste, disinfection, vehicles, and carpet extraction. <strong>Restoration</strong> covers <a href="/water-damage-cleanup/">water damage</a>, <a href="/mold-remediation/">mold</a>, and <a href="/fire-damage-cleanup/">fire damage</a>. <a href="/services/">See all services</a>.</p>
      ${credentialsHtml('Training and safety standards')}
      <h2>Credentials and paperwork</h2>
      <p>Property managers, insurers, and businesses can request our certificate of insurance and W-9 for their vendor files. Call or email us and we’ll send current copies. <a href="/vendor-partners/">Referral partner information</a>.</p>
      <h2>Contact</h2>
      <p>Phone (24/7): <a href="tel:${PHONE_TEL}" data-call="about">${PHONE_DISPLAY}</a><br />Email: <a href="mailto:${EMAIL}">${EMAIL}</a><br />Service area: Broward, Miami-Dade, and Palm Beach counties</p>
      <p>Follow us on <a href="${FACEBOOK}" rel="noopener">Facebook</a> and <a href="${INSTAGRAM}" rel="noopener">Instagram</a>.</p>
    </div>
    <aside class="sidebar" aria-label="Contact options">
      <div class="side-card"><h2 class="h3">Talk with our team</h2><p class="muted">Our phone line is answered 24/7.</p>${callBtn('about_sidebar')}<a href="/contact/#estimate" class="btn btn-outline">Get an Assessment</a></div>
    </aside>
  </div>
</section>
`;
  writePage('/about/', {
    title: 'About Peak Bio Clean | Meet Owner Parker Peak',
    description: 'Meet Parker Peak, owner of Peak Bio Clean: 6+ years of biohazard cleanup, specialty cleaning, and restoration experience serving South Florida.',
    canonical: DOMAIN + '/about/', bodyHtml, breadcrumb: crumbsLd(crumbs),
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'AboutPage', url: DOMAIN + '/about/', name: 'About Peak Bio Clean', about: { '@id': ORG_ID }, mainEntity: { '@type': 'Person', name: OWNER, jobTitle: 'Owner', worksFor: { '@id': ORG_ID }, image: DOMAIN + OWNER_PHOTO.src } }]
  }, {});
}

// ============================= CONTACT =============================
{
  const crumbs = [['Home', '/'], ['Contact', '/contact/']];
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'Contact', h1: 'Contact Peak Bio Clean', lead: `For anything urgent, call <a href="tel:${PHONE_TEL}" data-call="contact_hero" style="color:#fff;font-weight:700">${PHONE_DISPLAY}</a>. Our phone line is answered 24/7.`, ctas: false })}
${estimateSection({ location: 'contact', heading: 'Get an Assessment' })}
<section class="section">
  <div class="container grid-3">
    <div class="card"><h2 class="h3">Phone, 24/7</h2><p><a href="tel:${PHONE_TEL}" data-call="contact_card">${PHONE_DISPLAY}</a></p></div>
    <div class="card"><h2 class="h3">Email</h2><p><a href="mailto:${EMAIL}">${EMAIL}</a></p><p class="small">For non-urgent questions and vendor paperwork.</p></div>
    <div class="card"><h2 class="h3">Service area</h2><p><a href="/broward-county/">Broward</a>, <a href="/miami-dade-county/">Miami-Dade</a>, and <a href="/palm-beach-county/">Palm Beach</a> counties.</p></div>
  </div>
</section>
`;
  writePage('/contact/', {
    title: 'Contact Peak Bio Clean | (407) 758-0682, 24/7',
    description: 'Call (407) 758-0682 any time, or request a confidential estimate online. Serving Broward, Miami-Dade, and Palm Beach counties.',
    canonical: DOMAIN + '/contact/', bodyHtml, breadcrumb: crumbsLd(crumbs), estimateHref: '#estimate',
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'ContactPage', url: DOMAIN + '/contact/', name: 'Contact Peak Bio Clean', about: { '@id': ORG_ID } }]
  }, {});
}

// ============================= HELP GUIDE =============================
{
  const crumbs = [['Home', '/'], ['Help Guide', '/help-guide/']];
  const bodyHtml = `
${pageHero({ crumbs, eyebrow: 'Help guide', h1: 'What to Do First After a Death, Crime, or Biohazard at Home', lead: 'A short, practical guide for the first hours and days. It’s general information, not legal or medical advice.', ctas: '/contact/#estimate', updated: true })}
<section class="section">
  <div class="container with-sidebar">
    <div class="prose">
      <div class="notice notice--warn"><strong>If anyone is hurt or in danger, call 911 now.</strong> If you or someone you know is in crisis, call or text <strong>988</strong> to reach the 988 Suicide &amp; Crisis Lifeline, any time.</div>
      <h2>1. Let the authorities finish first</h2>
      <p>If police, fire rescue, or the medical examiner are involved, they will decide when the property is released. Don’t move or clean anything before then, and ask the officer or investigator for a case or report number. You may need it for insurance.</p>
      <h2>2. Keep everyone out of the affected area</h2>
      <p>Close the door to the area if you can, and keep children and pets away. Blood and other bodily fluids can carry infectious diseases, and household cleaners and methods aren’t designed for them. Please don’t try to clean it yourself.</p>
      <h2>3. Call your insurance company</h2>
      <p>Ask whether cleanup may be covered under your homeowners, renters, auto, or commercial policy, and get a claim number. Only your insurer can confirm coverage. <a href="/insurance-and-cost/">More about insurance and cost</a>.</p>
      <h2>4. Tell the people who need to know</h2>
      <ul>
        <li><strong>Landlord, property manager, or HOA</strong>, if you rent or live in a condo or managed community</li>
        <li><strong>Funeral home</strong>, if someone has passed away (they work with the medical examiner)</li>
        <li><strong>Family or the executor</strong>, if the property belongs to an estate</li>
      </ul>
      <h2>5. Choose a cleanup company carefully</h2>
      <p>Questions worth asking any company before you hire them:</p>
      <ul class="check-list">
        <li>Will I get a written scope and estimate before work begins?</li>
        <li>How will contaminated materials be packaged and disposed of?</li>
        <li>Can you provide a certificate of insurance?</li>
        <li>How are your technicians trained, and what protective equipment do they use?</li>
        <li>How long will the job take, and who will be on site?</li>
        <li>Will you use unmarked vehicles and keep this confidential?</li>
      </ul>
      <h2>6. Look after yourself</h2>
      <p>These situations are hard. It’s okay to let someone else handle the cleanup and to lean on family, friends, faith communities, or a counselor. If a crime was involved, your local victim advocate and Florida’s Bureau of Victim Compensation may be able to help with certain costs and support.</p>
      <h2>If a loved one’s home has become unsafe</h2>
      <p>Hoarding situations are rarely solved in one conversation. Keep the focus on safety rather than the stuff, avoid ultimatums where you can, and consider involving the person’s doctor, a counselor, or a case manager. When the time comes for a clean-out, we work at a pace the resident can manage and never throw things away without direction. <a href="/hoarding-cleanup/">About hoarding cleanup</a>.</p>
    </div>
    <aside class="sidebar" aria-label="Contact options">
      <div class="side-card"><h2 class="h3">Talk it through</h2><p class="muted">Call any time. We’ll explain your options with no pressure.</p>${callBtn('guide_sidebar')}<a href="/contact/#estimate" class="btn btn-outline">Get an Assessment</a></div>
    </aside>
  </div>
</section>
`;
  writePage('/help-guide/', {
    title: 'What to Do After a Death or Biohazard at Home | Help Guide',
    description: 'A short, practical guide for the first hours after a death, crime, or biohazard at home: safety, insurance, who to call, and choosing a cleanup company.',
    canonical: DOMAIN + '/help-guide/', bodyHtml, breadcrumb: crumbsLd(crumbs),
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'Article', headline: 'What to Do First After a Death, Crime, or Biohazard at Home', author: { '@type': 'Organization', name: BRAND, url: DOMAIN + '/' }, publisher: { '@id': ORG_ID }, mainEntityOfPage: DOMAIN + '/help-guide/' }]
  }, {});
}

// ============================= PRIVACY POLICY =============================
{
  const crumbs = [['Home', '/'], ['Privacy Policy', '/privacy-policy/']];
  const bodyHtml = `
${pageHero({ crumbs, h1: 'Privacy Policy', lead: 'How Peak Bio Clean handles the information you share through this website.', ctas: false, updated: true })}
<section class="section">
  <div class="container container--narrow prose">
    <h2>Information we collect</h2>
    <p>When you submit our estimate form, we collect the information you enter: your name, your phone number, and whether you would like a call or a text. We also record which page the form was sent from (which tells us the service you were reading about) and, if present, campaign details in the page address (such as “utm” tags) so we know how people find us.</p>
    <p>Please don’t include medical information, details about an incident, or photos in the form. We’ll discuss specifics by phone.</p>
    <h2>How we use it</h2>
    <p>We use your information only to respond to your request, provide an estimate, and deliver the services you ask for. We do not sell your information or share it for advertising.</p>
    <h2>Who processes it</h2>
    <p>Form submissions are delivered to us by email and text message. Our website is hosted by Vercel, and our email is provided by Google. These providers process data on our behalf to deliver the website and messages.</p>
    <h2>Cookies and analytics</h2>
    <p>This website does not use advertising cookies. If we add website analytics, we will measure page visits and button clicks in aggregate and will not send form contents to analytics providers. We will update this policy before doing so.</p>
    <h2>How long we keep it</h2>
    <p>We keep lead and job records only as long as needed to serve you, keep business records, and meet legal requirements.</p>
    <h2>Your choices</h2>
    <p>To ask what information we have about you, or to request that we correct or delete it, email <a href="mailto:${EMAIL}">${EMAIL}</a> or call <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a>.</p>
    <h2>Changes</h2>
    <p>We may update this policy. The date at the top of this page shows when it last changed.</p>
  </div>
</section>
`;
  writePage('/privacy-policy/', {
    title: 'Privacy Policy | Peak Bio Clean',
    description: 'How Peak Bio Clean collects, uses, and protects information submitted through peakbioclean.com.',
    canonical: DOMAIN + '/privacy-policy/', bodyHtml, breadcrumb: crumbsLd(crumbs)
  }, {});
}

// ============================= THANK-YOU (no-JS form fallback, not indexed) =============================
writePage('/thank-you/', {
  title: 'Request Received | Peak Bio Clean', description: 'We received your request.',
  canonical: DOMAIN + '/thank-you/', robots: 'noindex, follow',
  bodyHtml: `${pageHero({ crumbs: [['Home', '/'], ['Request received', '/thank-you/']], h1: 'Thank you. We received your request.', lead: `We’ll call you back as soon as possible. If it’s urgent, please call <a href="tel:${PHONE_TEL}" style="color:#fff;font-weight:700">${PHONE_DISPLAY}</a>.`, ctas: false })}`
}, null);

// ============================= SITEMAP + MANIFEST =============================
sitemapUrls.sort((a, b) => (a.loc === DOMAIN + '/' ? -1 : b.loc === DOMAIN + '/' ? 1 : a.loc.localeCompare(b.loc)));
// ============================= 404 =============================
// Served by Vercel with a 404 status for any missing URL (for example retired statewide county
// pages). Not in the sitemap, not indexable, no canonical.
{
  const bodyHtml = `
${pageHero({ crumbs: [['Home', '/']], eyebrow: 'Page not found', h1: 'We couldn’t find that page', lead: 'The page may have moved, or it covered an area we no longer serve. We serve Broward, Miami-Dade, and Palm Beach counties, and our phone line is answered 24/7.', ctas: false })}
<section class="section">
  <div class="container">
    <div class="btn-row">${callBtn('404')}<a href="/" class="btn btn-outline">Go to the homepage</a></div>
    <h2 class="mt-2">Popular pages</h2>
    <ul class="check-list">
      <li><a href="/services/">All services</a></li>
      <li><a href="/biohazard-cleanup/">Biohazard cleanup</a></li>
      <li><a href="/unattended-death-cleanup/">Unattended death cleanup</a></li>
      <li><a href="/hoarding-cleanup/">Hoarding cleanup</a></li>
      <li><a href="/vehicle-interior-deep-cleaning/">Vehicle interior deep cleaning</a></li>
      <li><a href="/service-areas/">Service areas</a></li>
      <li><a href="/insurance-and-cost/">Insurance &amp; cost</a></li>
    </ul>
  </div>
</section>
`;
  const html = pageShell({ title: 'Page Not Found | Peak Bio Clean', description: 'The page you were looking for could not be found.', canonical: DOMAIN + '/', bodyHtml, robots: 'noindex, follow' })
    .replace(/<link rel="canonical"[^>]*>\n?/, '').split(UPDATED_TOKEN).join('');
  fs.writeFileSync(path.join(ROOT, '404.html'), html);
}

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`).join('\n')}
</urlset>
`);
const ordered = {};
Object.keys(newManifest).sort().forEach(k => { ordered[k] = newManifest[k]; });
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(ordered, null, 1) + '\n');
{
  const seen = new Set([...DESC_REPORT.replaced, ...DESC_REPORT.alreadyCurrent, ...DESC_REPORT.conflicts]);
  const missing = Object.keys(META_DESCRIPTIONS).filter(k => !seen.has(k));
  console.log(`Descriptions: ${DESC_REPORT.replaced.length} replaced, ${DESC_REPORT.alreadyCurrent.length} already current, ${DESC_REPORT.conflicts.length} conflicts kept as-is, ${missing.length} mapped paths not built`);
  DESC_REPORT.conflicts.forEach(k => console.log('  conflict (newer copy kept): ' + k));
  missing.forEach(k => console.log('  not built: ' + k));
  DESC_REPORT.warnings.forEach(w => console.log('  check: ' + w));
}
console.log(`Pages written: ${Object.keys(newManifest).length}; sitemap URLs: ${sitemapUrls.length}; vehicle interior live: ${VEHICLE_INTERIOR_LIVE}`);
