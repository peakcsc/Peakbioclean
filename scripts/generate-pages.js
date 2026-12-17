#!/usr/bin/env node
/* Generates real, crawlable static pages (service pages, county pages, city+service pages,
   referral-partner pages, vendor & insurance pages) for peakbioclean.com, plus sitemap.xml.
   Run: node scripts/generate-pages.js
   Source of truth for services/counties is scripts/site-data.json (re-extract from index.html
   with scripts/extract-data.js if the service list changes). */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DOMAIN = 'https://peakbioclean.com';
const PHONE_DISPLAY = '(407) 758-0682';
const PHONE_TEL = '+14077580682';

const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'site-data.json'), 'utf8'));
const SERVICES = data.SERVICES; // [ [name, slug], ... ]
const SVC = data.SVC;           // slug -> {title, sub, intros[], incl[]}
const COUNTIES = data.COUNTIES; // [ name, ... ]

function countySlug(c) { return c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }

const CITIES = [
  { name: 'Fort Lauderdale', slug: 'fort-lauderdale', county: 'Broward' },
  { name: 'Hollywood', slug: 'hollywood', county: 'Broward' },
  { name: 'Pembroke Pines', slug: 'pembroke-pines', county: 'Broward' },
  { name: 'Miramar', slug: 'miramar', county: 'Broward' },
  { name: 'Coral Springs', slug: 'coral-springs', county: 'Broward' },
  { name: 'Davie', slug: 'davie', county: 'Broward' },
  { name: 'Plantation', slug: 'plantation', county: 'Broward' },
  { name: 'Miami', slug: 'miami', county: 'Miami-Dade' },
  { name: 'Hialeah', slug: 'hialeah', county: 'Miami-Dade' },
  { name: 'Doral', slug: 'doral', county: 'Miami-Dade' },
  { name: 'Miami Beach', slug: 'miami-beach', county: 'Miami-Dade' },
  { name: 'Homestead', slug: 'homestead', county: 'Miami-Dade' },
  { name: 'West Palm Beach', slug: 'west-palm-beach', county: 'Palm Beach' },
  { name: 'Boca Raton', slug: 'boca-raton', county: 'Palm Beach' },
  { name: 'Delray Beach', slug: 'delray-beach', county: 'Palm Beach' }
];

// The 7 highest-intent services get city pages (crossed with all 15 cities = 105 pages).
const CITY_SERVICE_SLUGS = [
  'biohazard-cleanup', 'crime-scene-cleanup', 'unattended-death-cleanup', 'biohazard-waste-disposal',
  'suicide-cleanup', 'decomposition-cleanup', 'blood-cleanup', 'hoarding-cleanup',
  'vehicle-cleanup', 'mold-remediation', 'water-damage-cleanup'
];

const CORE_MENU = [
  ['Biohazard Cleanup', 'biohazard-cleanup'],
  ['Crime Scene Cleanup', 'crime-scene-cleanup'], ['Biohazard Waste Disposal', 'biohazard-waste-disposal'],
  ['Vehicle Cleanup', 'vehicle-cleanup'], ['Trauma Cleanup', 'trauma-cleanup'],
  ['Unattended Death Cleanup', 'unattended-death-cleanup'], ['Suicide Cleanup', 'suicide-cleanup'],
  ['Hoarding Cleanup', 'hoarding-cleanup'], ['Blood Cleanup', 'blood-cleanup'],
  ['Decomposition Cleanup', 'decomposition-cleanup'], ['Mold Remediation & Removal', 'mold-remediation'],
  ['Water Damage Cleanup & Repair', 'water-damage-cleanup'], ['Commercial Steam Cleaning & Carpet Extraction', 'carpet-extraction-cleaning']
];

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Appends a brand suffix to a <title> only if it still fits a search-result-friendly length,
// so long page titles don't get truncated mid-brand in Google's results.
function brandTitle(base, suffix, max) {
  max = max || 60;
  const full = `${base} ${suffix}`;
  return full.length <= max ? full : base;
}

const TODAY = new Date().toISOString().slice(0, 10);
const TODAY_LABEL = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' });

// ---- Pull the live <style> block straight out of index.html so subpages never drift from the homepage look ----
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const styleMatch = indexHtml.match(/<style>([\s\S]*?)<\/style>/);
const SITE_CSS = styleMatch ? styleMatch[1] : '';

const EXTRA_CSS = `
/* Subpage-only layout (service/county/city/partner pages) */
.subhero { background: linear-gradient(135deg, var(--blue-dark), var(--blue)); color: #fff; padding: 7.5rem 0 4rem; }
.subhero .eyebrow { color: #cfe0f7; }
.subhero h1 { color: #fff; font-size: clamp(1.9rem, 4vw, 2.8rem); margin: 0.4rem 0 1rem; }
.subhero p.lead { color: #e7eefa; max-width: 640px; }
.subhero .hero-cta { margin-top: 1.5rem; }
.breadcrumbs { font-size: 0.82rem; color: #cfe0f7; margin-bottom: 0.75rem; }
.breadcrumbs a { color: #cfe0f7; text-decoration: underline; }
.sub-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 3rem; align-items: start; }
@media (max-width: 900px) { .sub-grid { grid-template-columns: 1fr; } }
.sub-list { margin: 1rem 0 1.5rem; }
.sub-list li { position: relative; padding-left: 1.6rem; margin-bottom: 0.6rem; color: var(--text); }
.sub-list li::before { content: ''; position: absolute; left: 0; top: 0.5rem; width: 8px; height: 8px; border-radius: 50%; background: var(--red); }
.side-card { background: var(--gray-light); border-radius: var(--radius); padding: 1.75rem; margin-bottom: 1.5rem; }
.side-card h3 { font-size: 1.05rem; margin-bottom: 0.75rem; }
.side-card .btn { width: 100%; margin-top: 0.5rem; }
.pill-row { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem; }
.svc-pill { background: var(--blue-light); color: var(--blue); font-weight: 600; font-size: 0.82rem; padding: 0.4rem 0.85rem; border-radius: 50px; }
.svc-pill:hover { background: var(--blue); color: #fff; }
.icp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; margin-top: 2.5rem; }
.job-gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0.75rem; margin: 1rem 0 2rem; }
.job-gallery img { width: 100%; height: 150px; object-fit: cover; border-radius: var(--radius); box-shadow: var(--shadow); }
.gallery-filters { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-bottom: 1.75rem; }
.gallery-filter { background: var(--gray-light); border: 1px solid var(--border); color: var(--text); font-weight: 600; font-size: 0.85rem; padding: 0.7rem 1.1rem; border-radius: 50px; cursor: pointer; transition: background 0.15s ease, color 0.15s ease; min-height: 44px; }
.gallery-filter:hover { background: var(--blue-light); }
.gallery-filter.is-active { background: var(--blue); color: #fff; border-color: var(--blue); }
.gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
.gallery-item { position: relative; display: block; border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow); aspect-ratio: 4/3; }
.gallery-item img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.25s ease; }
.gallery-item:hover img { transform: scale(1.06); }
.gallery-item-tag { position: absolute; left: 0.6rem; bottom: 0.6rem; background: rgba(10,20,35,0.72); color: #fff; font-size: 0.72rem; font-weight: 700; padding: 0.3rem 0.7rem; border-radius: 50px; }
.gallery-item.is-hidden { display: none; }
.lightbox { display: none; position: fixed; inset: 0; z-index: 500; background: rgba(5,10,20,0.92); flex-direction: column; align-items: center; justify-content: center; padding: 2rem 1.25rem; text-align: center; }
.lightbox.is-open { display: flex; }
.lightbox img { max-width: min(92vw, 900px); max-height: 68vh; border-radius: var(--radius); box-shadow: 0 10px 40px rgba(0,0,0,0.5); }
.lightbox p { color: #e7eefa; margin: 1rem 0 0.75rem; max-width: 640px; }
.lightbox-close { position: absolute; top: 1.25rem; right: 1.5rem; background: none; border: none; color: #fff; font-size: 2.2rem; line-height: 1; cursor: pointer; }
.icp-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 1.75rem; box-shadow: var(--shadow); }
.icp-card h3 { color: var(--blue-dark); margin-bottom: 0.6rem; font-size: 1.1rem; }
.icp-card a.btn { margin-top: 1rem; }
.blog-post p { margin-bottom: 1.1rem; }
.blog-post h2 { margin: 2rem 0 0.9rem; color: var(--blue-dark); font-size: 1.4rem; }
.blog-post ul { margin: 0 0 1.3rem; }
.blog-post li { position: relative; padding-left: 1.6rem; margin-bottom: 0.55rem; }
.blog-post li::before { content: ''; position: absolute; left: 0; top: 0.55rem; width: 7px; height: 7px; border-radius: 50%; background: var(--red); }
.blog-post a { color: var(--blue); text-decoration: underline; font-weight: 600; }
.page-updated { color: var(--gray); font-size: 0.85rem; margin: 0.25rem 0 1.25rem; }
.quick-facts { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.25); border-radius: var(--radius); padding: 1.25rem 1.5rem; margin-top: 1.5rem; max-width: 560px; }
.quick-facts h2 { color: #fff; font-size: 1rem; margin-bottom: 0.6rem; }
.quick-facts ul { margin: 0; }
.quick-facts li { color: #eaf1fb; font-size: 0.92rem; margin-bottom: 0.4rem; }
.quick-facts li strong { color: #fff; }
.quick-facts a { color: #fff; text-decoration: underline; }
.yt-short { position: relative; width: 100%; max-width: 320px; aspect-ratio: 9/16; border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow); margin: 1rem 0 0.5rem; background: #000; cursor: pointer; border: 0; padding: 0; display: block; }
.yt-short iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }
.yt-short img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.yt-short .yt-play { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.25); }
.yt-short .yt-play svg { width: 54px; height: 54px; }
`;

function breadcrumbJsonLd(crumbs) {
  // crumbs: [[name, url], ...] — url omitted on the final (current) item
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, url], i) => {
      const item = { '@type': 'ListItem', position: i + 1, name };
      if (url) item.item = url;
      return item;
    })
  });
}

function faqJsonLd(qa) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qa.map(([q, a]) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  });
}

function pageShell({ title, description, canonical, ogImage, bodyHtml, jsonLd, breadcrumb }) {
  ogImage = ogImage || DOMAIN + '/og-image.png';
  const jsonLdList = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
  const jsonLdBlocks = [...jsonLdList, breadcrumb ? breadcrumbJsonLd(breadcrumb) : null]
    .filter(Boolean)
    .map(j => `<script type="application/ld+json">${j}</script>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
<meta name="author" content="Peak Bio Clean" />
<meta name="theme-color" content="#1965B1" />
<link rel="canonical" href="${canonical}" />
<link rel="icon" type="image/png" sizes="32x32" href="/assets/logo/favicon-32.png" />
<link rel="icon" type="image/png" sizes="64x64" href="/assets/logo/favicon-64.png" />
<link rel="apple-touch-icon" href="/assets/logo/favicon-180.png" />
<meta name="geo.region" content="US-FL" />
<meta name="geo.placename" content="Florida" />
<meta property="og:site_name" content="Peak Bio Clean" />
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
${jsonLdBlocks}
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<style>${SITE_CSS}${EXTRA_CSS}</style>
</head>
<body id="top">
<div class="topbar">
  <div class="topbar-inner">
    <div class="topbar-info">
      <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a>
      <a href="mailto:info@peakbioclean.com">✉ info@peakbioclean.com</a>
      <span>Your Local Biohazard Cleanup Team — 24/7</span>
    </div>
    <div class="topbar-social">
      <a href="https://www.facebook.com/Peakbioclean" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg></a>
      <a href="https://www.instagram.com/peakbioclean" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.9.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.9.07s-3.63 0-4.9-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 01-1.38-.9 3.7 3.7 0 01-.9-1.38c-.16-.43-.36-1.06-.41-2.23C2.2 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41C8.4 2.2 8.8 2.2 12 2.2zm0 3.6a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zm0 10.2a4 4 0 110-8 4 4 0 010 8zm6.4-10.4a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z"/></svg></a>
    </div>
  </div>
</div>
<header class="site-header scrolled">
  <nav class="nav">
    <a href="/" class="brand" aria-label="Peak Bio Clean — Home">
      <img class="brand-logo brand-logo--color" src="/assets/logo/logo-color-2.png" alt="Peak Bio Clean" />
    </a>
    <ul class="nav-links" id="navLinks">
      <li><a href="/#about">About</a></li>
      <li class="has-dropdown"><a href="/services/">Services <span class="caret">▼</span></a><div class="mega-menu" id="megaMenu"></div></li>
      <li class="has-dropdown areas-dd"><a href="/#areas">Service Areas <span class="caret">▼</span></a><div class="mega-menu counties" id="countiesMenu"></div></li>
      <li><a href="/gallery/">Gallery</a></li>
      <li><a href="/vendor-partners/">Partners</a></li>
      <li><a href="/blog/">Blog</a></li>
      <li><a href="/#contact">Contact</a></li>
      <li class="nav-right"><a href="/#why">Why Us</a></li>
    </ul>
    <a href="tel:${PHONE_TEL}" class="nav-phone">${PHONE_DISPLAY}</a>
    <button class="hamburger" id="hamburger" aria-label="Toggle menu"><span></span><span></span><span></span></button>
  </nav>
</header>

${bodyHtml}

<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="/" class="footer-logo" aria-label="Peak Bio Clean — Home">
          <img src="/assets/logo/logo-white-2.png" alt="Peak Bio Clean" />
        </a>
        <p>Compassionate, professional, and trusted biohazard, crime scene, and trauma cleanup. Fully licensed, insured &amp; bondable. Available 24/7 across South Florida.</p>
        <a href="tel:${PHONE_TEL}" class="footer-phone">${PHONE_DISPLAY}</a>
        <div class="footer-social">
          <a href="https://www.facebook.com/Peakbioclean" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg></a>
          <a href="https://www.instagram.com/peakbioclean" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.9.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.9.07s-3.63 0-4.9-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 01-1.38-.9 3.7 3.7 0 01-.9-1.38c-.16-.43-.36-1.06-.41-2.23C2.2 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41C8.4 2.2 8.8 2.2 12 2.2zm0 3.6a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zm0 10.2a4 4 0 110-8 4 4 0 010 8zm6.4-10.4a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z"/></svg></a>
        </div>
      </div>
      <div>
        <h4>Services</h4>
        <ul>
          <li><a href="/crime-scene-cleanup/">Crime Scene Cleanup</a></li>
          <li><a href="/trauma-cleanup/">Trauma Cleanup</a></li>
          <li><a href="/unattended-death-cleanup/">Unattended Death</a></li>
          <li><a href="/hoarding-cleanup/">Hoarding Cleanup</a></li>
          <li><a href="/biohazard-waste-disposal/">Biohazard Disposal</a></li>
          <li><a href="/services/">All Services →</a></li>
        </ul>
      </div>
      <div>
        <h4>Company</h4>
        <ul>
          <li><a href="/#about">About Us</a></li>
          <li><a href="/#why">Why Choose Us</a></li>
          <li><a href="/#areas">Service Areas</a></li>
          <li><a href="/#contact">Contact</a></li>
          <li><a href="/gallery/">Photo Gallery</a></li>
          <li><a href="/blog/">Blog</a></li>
          <li><a href="/vendor-partners/">Referral Partners</a></li>
          <li><a href="/insurance-and-cost/">Insurance &amp; Cost</a></li>
        </ul>
      </div>
      <div>
        <h4>Service Areas</h4>
        <ul>
          <li><a href="/miami-dade-county/">Miami-Dade County</a></li>
          <li><a href="/broward-county/">Broward County</a></li>
          <li><a href="/palm-beach-county/">Palm Beach County</a></li>
          <li><a href="/#areas">All of Florida</a></li>
        </ul>
      </div>
    </div>
  </div>
  <div class="footer-bottom">
    <p>© <span id="year"></span> Peak Bio Clean. All Rights Reserved. | Licensed, Insured &amp; Bondable in Florida | Available 24/7</p>
  </div>
</footer>

<div class="mobile-cta-bar">
  <a href="tel:${PHONE_TEL}" class="mobile-cta-call">Call 24/7</a>
  <a href="/#contact" class="mobile-cta-quote">Get Instant Quote →</a>
</div>
<script src="/assets/js/nav.js" defer></script>
</body>
</html>
`;
}

function writePage(relPath, html) {
  const dir = path.join(ROOT, relPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

const sitemapUrls = [{ loc: DOMAIN + '/', priority: '1.0', changefreq: 'weekly' }];

function addSitemap(urlPath, priority, lastmod) {
  sitemapUrls.push({ loc: DOMAIN + urlPath, priority: priority || '0.7', changefreq: 'monthly', lastmod });
}

// YouTube Shorts tied to a specific service page (slug -> YouTube video ID)
const VIDEOS = {};
const IMAGES = {
  'vehicle-cleanup': { src: '/assets/photos/vehicle-cleaning.webp', alt: 'Peak Bio Clean technician cleaning a vehicle interior' }
};

// Real job-site photo galleries tied to specific service pages (slug -> [{src, alt}])
const GALLERIES = {
  'hoarding-cleanup': [
    { src: '/assets/photos/hoarding/property-a-1.webp', alt: 'Hoarding cleanup job — cluttered room before remediation' },
    { src: '/assets/photos/hoarding/property-a-2.webp', alt: 'Hoarding cleanup job — kitchen counter buried in clutter' },
    { src: '/assets/photos/hoarding/property-a-3.webp', alt: 'Hoarding cleanup job — bedroom filled with boxes and debris' },
    { src: '/assets/photos/hoarding/property-a-4.webp', alt: 'Hoarding cleanup job — stacked boxes and packages' },
    { src: '/assets/photos/hoarding/property-a-5.webp', alt: 'Hoarding cleanup job — kitchen packed with boxes' },
    { src: '/assets/photos/hoarding/property-a-6.webp', alt: 'Hoarding cleanup job — living area piled with belongings' },
    { src: '/assets/photos/hoarding/property-a-7.webp', alt: 'Hoarding cleanup job — bathtub with heavy grime buildup' },
    { src: '/assets/photos/hoarding/property-a-8.webp', alt: 'Hoarding cleanup job — toilet and bathroom floor needing deep cleaning' },
    { src: '/assets/photos/hoarding/property-a-9.webp', alt: 'Hoarding cleanup job — bathroom sink in need of restoration' },
    { src: '/assets/photos/hoarding/property-a-10.webp', alt: 'Hoarding cleanup job — cluttered bathroom floor' },
    { src: '/assets/photos/hoarding/property-b-1.webp', alt: 'Hoarding cleanup job — second property bedroom with piled belongings' },
    { src: '/assets/photos/hoarding/property-b-2.webp', alt: 'Hoarding cleanup job — hallway and bookshelves full of items' },
    { src: '/assets/photos/hoarding/property-b-3.webp', alt: 'Hoarding cleanup job — bedroom with cluttered bed and floor' },
    { src: '/assets/photos/hoarding/property-b-4.webp', alt: 'Hoarding cleanup job — doorway blocked by debris' },
    { src: '/assets/photos/hoarding/property-b-5.webp', alt: 'Hoarding cleanup job — hallway closet packed with items' },
    { src: '/assets/photos/hoarding/property-b-6.webp', alt: 'Hoarding cleanup job — bedroom corner filled with belongings' },
    { src: '/assets/photos/hoarding/property-b-7.webp', alt: 'Hoarding cleanup job — living room covered in clutter' },
    { src: '/assets/photos/hoarding/property-b-8.webp', alt: 'Hoarding cleanup job — den packed with furniture and boxes' }
  ],
  'biohazard-waste-disposal': [
    { src: '/assets/photos/equipment/kit-flatlay-1.webp', alt: 'Biohazard cleanup kit — PPE, waste bags, and disinfectant laid out before a job' },
    { src: '/assets/photos/equipment/kit-flatlay-2.webp', alt: 'Biohazard decontamination supplies staged on plastic sheeting' },
    { src: '/assets/photos/equipment/kit-flatlay-3.webp', alt: 'Biohazard cleanup supplies — gloves, respirator, and spray bottles' },
    { src: '/assets/photos/equipment/kit-flatlay-4.webp', alt: 'Biohazard waste bags and PPE staged outside a job site' },
    { src: '/assets/photos/equipment/service-van-interior.webp', alt: 'Peak Bio Clean service van interior with labeled biohazard waste containers' }
  ],
  'fire-damage-cleanup': [
    { src: '/assets/photos/commercial/warehouse-debris-1.webp', alt: 'Commercial fire damage cleanup — collapsed racking and debris inside a burned warehouse' },
    { src: '/assets/photos/commercial/warehouse-debris-2.webp', alt: 'Commercial fire damage cleanup — fire-damaged warehouse interior before debris removal' },
    { src: '/assets/photos/commercial/warehouse-debris-3.webp', alt: 'Commercial fire damage cleanup — scorched structural debris piled for removal' }
  ]
};

// Full photo gallery (/gallery/) — every real job photo, grouped by category with a link back to the matching service page.
const GALLERY_CATEGORIES = [
  { key: 'hoarding', label: 'Hoarding Cleanup', href: '/hoarding-cleanup/', items: GALLERIES['hoarding-cleanup'] },
  { key: 'equipment', label: 'Biohazard Equipment', href: '/biohazard-waste-disposal/', items: GALLERIES['biohazard-waste-disposal'] },
  { key: 'commercial', label: 'Fire & Commercial Damage', href: '/fire-damage-cleanup/', items: GALLERIES['fire-damage-cleanup'] },
  { key: 'vehicle', label: 'Vehicle Cleanup', href: '/vehicle-cleanup/', items: [
    { src: '/assets/photos/vehicle-cleaning.webp', alt: 'Peak Bio Clean technician cleaning a vehicle interior' }
  ] }
];

// ============================= SERVICE PAGES =============================
SERVICES.forEach(([name, slug]) => {
  const d = SVC[slug];
  if (!d) return;
  const title = brandTitle(`${d.title} in South Florida`, '| 24/7 Peak Bio Clean');
  const description = `${d.sub} Available 24/7 in South Florida. Call ${PHONE_DISPLAY}.`;
  const canonical = `${DOMAIN}/${slug}/`;
  const videoId = VIDEOS[slug];
  const videoHtml = videoId ? `
      <h2 style="margin-top:2rem;">Watch: ${esc(d.title)}</h2>
      <button type="button" class="yt-short" data-yt-id="${videoId}" aria-label="Play video: ${esc(d.title)}">
        <img src="https://img.youtube.com/vi/${videoId}/hqdefault.jpg" alt="${esc(d.title)} — Peak Bio Clean video thumbnail" loading="lazy" />
        <span class="yt-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,0.45)"/><path d="M10 8l6 4-6 4V8z" fill="#fff"/></svg></span>
      </button>` : '';
  const image = IMAGES[slug];
  const imageHtml = image ? `
      <img src="${image.src}" alt="${esc(image.alt)}" style="width:100%;max-width:480px;border-radius:var(--radius);box-shadow:var(--shadow);margin:1rem 0 0.5rem;" />` : '';
  const gallery = GALLERIES[slug];
  const galleryHtml = gallery ? `
      <h2 style="margin-top:2rem;">From Our Job Sites</h2>
      <p class="muted">Real photos from Peak Bio Clean jobs across South Florida.</p>
      <div class="job-gallery">${gallery.map(g => `<img src="${g.src}" alt="${esc(g.alt)}" loading="lazy" />`).join('')}</div>` : '';
  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: d.title,
    name: d.title,
    description: d.sub,
    provider: { '@type': 'LocalBusiness', name: 'Peak Bio Clean', telephone: PHONE_TEL, url: DOMAIN },
    areaServed: [
      { '@type': 'AdministrativeArea', name: 'Miami-Dade County, FL' },
      { '@type': 'AdministrativeArea', name: 'Broward County, FL' },
      { '@type': 'AdministrativeArea', name: 'Palm Beach County, FL' }
    ]
  };
  const lower = d.title.toLowerCase();
  const faqLd = faqJsonLd([
    [`How much does ${lower} cost in South Florida?`, `Cost varies by situation. Many ${lower} services may be covered by homeowners, renters, or auto insurance depending on your policy. Call ${PHONE_DISPLAY} for a free, honest estimate before any work begins.`],
    [`Do you offer ${lower} near me?`, `Yes — Peak Bio Clean provides ${lower} across South Florida (Miami-Dade, Broward, and Palm Beach counties), available 24/7 including holidays.`],
    [`Are you licensed and insured for ${lower}?`, `Yes. Peak Bio Clean is licensed, insured, and bondable in Florida, and our technicians are OSHA trained and EPA compliant.`],
    [`How fast can you respond?`, `We're available 24/7, and a real person answers every call. Call ${PHONE_DISPLAY} and we'll talk you through what happens next right away.`]
  ]);
  const otherServices = SERVICES.filter(s => s[1] !== slug).slice(0, 10)
    .map(s => `<a class="svc-pill" href="/${s[1]}/">${esc(s[0])}</a>`).join('');
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / <a href="/services/">Services</a> / ${esc(d.title)}</p>
    <p class="eyebrow">24/7 Emergency Response</p>
    <h1>${esc(d.title)} in South Florida</h1>
    <p class="lead"><strong>Peak Bio Clean</strong> provides ${lower} across South Florida, available 24/7. ${esc(d.sub)}</p>
    <p class="page-updated" style="color:#cfe0f7;">Last updated: ${TODAY_LABEL}</p>
    <div class="hero-cta">
      <a href="tel:${PHONE_TEL}" class="btn btn-red">Call Now — ${PHONE_DISPLAY}</a>
      <a href="/#contact" class="btn btn-outline" style="color:#fff;border-color:#fff;">Request Cleanup Assistance</a>
    </div>
    <div class="quick-facts">
      <h2>Quick Facts</h2>
      <ul>
        <li><strong>Company:</strong> Peak Bio Clean — owned and operated by Parker Peak</li>
        <li><strong>Service:</strong> ${esc(d.title)}</li>
        <li><strong>Serving:</strong> All of Florida, 24/7 including holidays</li>
        <li><strong>Licensed, insured &amp; bondable</strong> · OSHA trained · EPA compliant</li>
        <li><strong>Cost:</strong> often covered by insurance — <a href="/insurance-and-cost/">see how it works</a></li>
        <li><strong>Phone:</strong> <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a></li>
      </ul>
    </div>
  </div>
</section>
<section class="section">
  <div class="container sub-grid">
    <div>
      ${d.intros.map(p => `<p>${esc(p)}</p>`).join('')}${imageHtml}${videoHtml}${galleryHtml}
      <h2 style="margin-top:2rem;">What's Included</h2>
      <ul class="sub-list">${d.incl.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <h2>Insurance &amp; Cost</h2>
      <p>Many ${lower} services may be covered by homeowners, renters, or auto insurance, depending on your specific policy. We document everything and work directly with your provider.</p>
      <h2>Common Questions</h2>
      <div class="faq-list">
        <details class="faq-item"><summary>How much does ${lower} cost in South Florida?</summary><p>Cost varies by situation. Many ${lower} services may be covered by homeowners, renters, or auto insurance depending on your policy. Call ${PHONE_DISPLAY} for a free, honest estimate before any work begins.</p></details>
        <details class="faq-item"><summary>Do you offer ${lower} near me?</summary><p>Yes — Peak Bio Clean provides ${lower} across South Florida (Miami-Dade, Broward, and Palm Beach counties), available 24/7 including holidays.</p></details>
        <details class="faq-item"><summary>Are you licensed and insured for ${lower}?</summary><p>Yes. Peak Bio Clean is licensed, insured, and bondable in Florida, and our technicians are OSHA trained and EPA compliant.</p></details>
        <details class="faq-item"><summary>How fast can you respond?</summary><p>We're available 24/7, and a real person answers every call. Call ${PHONE_DISPLAY} and we'll talk you through what happens next right away.</p></details>
      </div>
      <h2>We Also Help With</h2>
      <div class="pill-row">${otherServices}</div>
      ${CITY_SERVICE_SLUGS.includes(slug) ? `<h2>Available in These Cities</h2><div class="pill-row">${CITIES.map(c => `<a class="svc-pill" href="/${slug}-${c.slug}/">${esc(d.title)} — ${esc(c.name)}</a>`).join('')}</div>` : ''}
    </div>
    <div>
      <div class="side-card">
        <h3>Need Help Now?</h3>
        <p class="muted">Available 24/7, including holidays. A real person answers every call.</p>
        <a href="tel:${PHONE_TEL}" class="btn btn-red">Call ${PHONE_DISPLAY}</a>
        <a href="/#contact" class="btn btn-outline">Request Assessment</a>
      </div>
      <div class="side-card">
        <h3>Serving South Florida</h3>
        <p class="muted">Miami-Dade, Broward, and Palm Beach counties.</p>
        <a href="/#areas" class="btn btn-outline">View Service Areas</a>
      </div>
    </div>
  </div>
</section>
`;
  writePage(`/${slug}`, pageShell({
    title, description, canonical, bodyHtml,
    jsonLd: [JSON.stringify(serviceLd), faqLd],
    breadcrumb: [['Home', DOMAIN + '/'], ['Services', DOMAIN + '/services/'], [d.title, null]]
  }));
  addSitemap(`/${slug}/`, '0.8', TODAY);
});

// ============================= ALL SERVICES INDEX =============================
{
  const title = 'All Services | Biohazard, Crime Scene & Trauma Cleanup South Florida | Peak Bio Clean';
  const description = 'Every biohazard, crime scene, trauma, and cleanup service Peak Bio Clean provides across South Florida — available 24/7, licensed and insured.';
  const canonical = `${DOMAIN}/services/`;
  const cards = SERVICES.map(([name, slug]) => {
    const d = SVC[slug];
    return `<a class="icp-card" href="/${slug}/"><h3>${esc(name)}</h3><p class="muted">${esc(d ? d.sub : '')}</p></a>`;
  }).join('');
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / Services</p>
    <p class="eyebrow">Complete Service List</p>
    <h1>All Biohazard &amp; Cleanup Services</h1>
    <p class="lead">Available 24/7 across South Florida. Licensed, insured, and discreet.</p>
    <div class="hero-cta"><a href="tel:${PHONE_TEL}" class="btn btn-red">Call Now — ${PHONE_DISPLAY}</a></div>
  </div>
</section>
<section class="section"><div class="container"><div class="icp-grid">${cards}</div></div></section>
`;
  writePage('/services', pageShell({
    title, description, canonical, bodyHtml,
    breadcrumb: [['Home', DOMAIN + '/'], ['Services', null]]
  }));
  addSitemap('/services/', '0.9');
}

// ============================= SERVICE AREAS PAGE =============================
{
  const countyBlocks = COUNTIES.map(name => {
    const cities = CITIES.filter(c => c.county === name);
    return `
    <div>
      <h3 style="margin:1.75rem 0 0.75rem;color:var(--blue-dark);"><a href="/${countySlug(name)}-county/">${esc(name)} County</a></h3>
      <div class="pill-row">${cities.map(c => `<a class="svc-pill" href="/crime-scene-cleanup-${c.slug}/">${esc(c.name)}</a>`).join('')}</div>
    </div>`;
  }).join('');
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / Service Areas</p>
    <p class="eyebrow">South Florida Coverage</p>
    <h1>Serving Miami-Dade, Broward &amp; Palm Beach Counties</h1>
    <p class="lead">Crime scene, trauma, and biohazard cleanup — available 24/7 across South Florida.</p>
    <div class="hero-cta"><a href="tel:${PHONE_TEL}" class="btn btn-red">Call Now — ${PHONE_DISPLAY}</a></div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="fl-coverage">
      <h3>South Florida, Covered 24/7</h3>
      <p>Peak Bio Clean responds throughout Miami-Dade, Broward, and Palm Beach counties, 24/7. Find your county below for local response details, or call any time.</p>
    </div>
    ${countyBlocks}
  </div>
</section>
`;
  writePage('/service-areas', pageShell({
    title: 'Service Areas | South Florida | Peak Bio Clean',
    description: 'Peak Bio Clean serves Miami-Dade, Broward, and Palm Beach counties with 24/7 crime scene, trauma, and biohazard cleanup. Find your county.',
    canonical: `${DOMAIN}/service-areas/`,
    bodyHtml,
    breadcrumb: [['Home', DOMAIN + '/'], ['Service Areas', null]]
  }));
  addSitemap('/service-areas/', '0.8');
}

// ============================= COUNTY PAGES =============================
COUNTIES.forEach(name => {
  const slug = countySlug(name);
  const title = brandTitle(`Biohazard & Crime Scene Cleanup in ${name} County, FL`, '| Peak Bio Clean');
  const description = `Peak Bio Clean provides 24/7 crime scene, trauma, and biohazard cleanup in ${name} County, Florida. Licensed, insured, discreet. Call ${PHONE_DISPLAY}.`;
  const canonical = `${DOMAIN}/${slug}-county/`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: `Peak Bio Clean — ${name} County`,
    telephone: PHONE_TEL,
    url: canonical,
    areaServed: { '@type': 'AdministrativeArea', name: `${name} County, Florida` }
  });
  const faqLd = faqJsonLd([
    [`Does Peak Bio Clean serve all of ${name} County?`, `Yes — Peak Bio Clean serves every city and town in ${name} County, 24/7 including holidays.`],
    [`How fast can you respond in ${name} County?`, `We're available around the clock. Call ${PHONE_DISPLAY} and a real person will talk you through what happens next immediately.`],
    [`Are you licensed and insured in ${name} County?`, `Yes. Peak Bio Clean is licensed, insured, and bondable in Florida, and our technicians are OSHA trained and EPA compliant.`],
    [`Will my insurance cover cleanup in ${name} County?`, `Many crime scene, trauma, and biohazard cleanup situations may be covered by homeowners, renters, or auto insurance, depending on your policy. We document everything and coordinate directly with your provider.`]
  ]);
  const otherCounties = COUNTIES.filter(c => c !== name).slice(0, 12)
    .map(c => `<a class="svc-pill" href="/${countySlug(c)}-county/">${esc(c)} County</a>`).join('');
  const coreServiceLinks = CORE_MENU.map(([n, s]) => `<a class="svc-pill" href="/${s}/">${esc(n)}</a>`).join('');
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / <a href="/service-areas/">Service Areas</a> / ${esc(name)} County</p>
    <p class="eyebrow">Local 24/7 Response</p>
    <h1>Biohazard &amp; Crime Scene Cleanup in ${esc(name)} County</h1>
    <p class="lead"><strong>Peak Bio Clean</strong> provides crime scene, trauma, and biohazard cleanup in ${esc(name)} County, Florida, available 24/7. We respond quickly, work discreetly with unmarked vehicles, and handle the entire remediation so you don't have to face it alone.</p>
    <p class="page-updated" style="color:#cfe0f7;">Last updated: ${TODAY_LABEL}</p>
    <div class="hero-cta">
      <a href="tel:${PHONE_TEL}" class="btn btn-red">Call Now — ${PHONE_DISPLAY}</a>
      <a href="/#contact" class="btn btn-outline" style="color:#fff;border-color:#fff;">Request Cleanup Assistance</a>
    </div>
    <div class="quick-facts">
      <h2>Quick Facts</h2>
      <ul>
        <li><strong>Company:</strong> Peak Bio Clean — owned and operated by Parker Peak</li>
        <li><strong>Serving:</strong> All of ${esc(name)} County, 24/7 including holidays</li>
        <li><strong>Services:</strong> Crime scene, trauma, biohazard, unattended death, hoarding cleanup &amp; more</li>
        <li><strong>Licensed, insured &amp; bondable</strong> · OSHA trained · EPA compliant</li>
        <li><strong>Cost:</strong> often covered by insurance — <a href="/insurance-and-cost/">see how it works</a></li>
        <li><strong>Phone:</strong> <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a></li>
      </ul>
    </div>
  </div>
</section>
<section class="section">
  <div class="container sub-grid">
    <div>
      <p>When something happens in ${esc(name)} County — an unattended death, a violent crime, a hoarding situation, or any biohazard exposure — Peak Bio Clean is available around the clock. We arrive quickly, work discreetly with unmarked vehicles, and handle the entire remediation so you don't have to face it alone.</p>
      <p>Our technicians are OSHA trained, EPA compliant, and fully licensed, insured, and bondable in Florida. We coordinate directly with your insurance provider whenever possible to reduce your out-of-pocket cost.</p>
      <h2>Our Services in ${esc(name)} County</h2>
      <div class="pill-row">${coreServiceLinks}</div>
      ${name === 'Broward' ? `<p>In Broward County, we're frequently called for <a href="/crime-scene-cleanup-hollywood/">crime scene cleanup in Hollywood</a>, as well as Fort Lauderdale, Pembroke Pines, Miramar, and Coral Springs.</p>` : ''}
      <h2 style="margin-top:2rem;">Our Process</h2>
      <ul class="sub-list">
        <li>Call anytime, 24/7 — a real person answers immediately</li>
        <li>Fast on-site assessment and a clear plan before we begin</li>
        <li>Complete biohazard removal, decontamination, and disinfection</li>
        <li>Documentation and insurance coordination</li>
        <li>A safe, sanitary property when we're done</li>
      </ul>
      <h2>Insurance &amp; Cost</h2>
      <p>Many cleanup situations in ${esc(name)} County may be covered by homeowners, renters, or auto insurance, depending on your policy. We document everything and work directly with your provider.</p>
      <h2>Common Questions</h2>
      <div class="faq-list">
        <details class="faq-item"><summary>Does Peak Bio Clean serve all of ${esc(name)} County?</summary><p>Yes — Peak Bio Clean serves every city and town in ${esc(name)} County, 24/7 including holidays.</p></details>
        <details class="faq-item"><summary>How fast can you respond in ${esc(name)} County?</summary><p>We're available around the clock. Call ${PHONE_DISPLAY} and a real person will talk you through what happens next immediately.</p></details>
        <details class="faq-item"><summary>Are you licensed and insured in ${esc(name)} County?</summary><p>Yes. Peak Bio Clean is licensed, insured, and bondable in Florida, and our technicians are OSHA trained and EPA compliant.</p></details>
        <details class="faq-item"><summary>Will my insurance cover cleanup in ${esc(name)} County?</summary><p>Many crime scene, trauma, and biohazard cleanup situations may be covered by homeowners, renters, or auto insurance, depending on your policy. We document everything and coordinate directly with your provider.</p></details>
      </div>
      ${(() => {
        const citiesInCounty = CITIES.filter(c => c.county === name);
        if (!citiesInCounty.length) return '';
        const links = citiesInCounty.map(c => `<a class="svc-pill" href="/${CITY_SERVICE_SLUGS[0]}-${c.slug}/">${esc(c.name)}</a>`).join('');
        return `<h2>Cities We Serve in ${esc(name)} County</h2><div class="pill-row">${links}</div>`;
      })()}
      <h2>We Also Serve</h2>
      <div class="pill-row">${otherCounties}</div>
    </div>
    <div>
      <div class="side-card">
        <h3>Need Help in ${esc(name)} County?</h3>
        <p class="muted">Available 24/7, including holidays. A real person answers every call.</p>
        <a href="tel:${PHONE_TEL}" class="btn btn-red">Call ${PHONE_DISPLAY}</a>
        <a href="/#contact" class="btn btn-outline">Request Assessment</a>
      </div>
    </div>
  </div>
</section>
`;
  writePage(`/${slug}-county`, pageShell({
    title, description, canonical, bodyHtml,
    jsonLd: [jsonLd, faqLd],
    breadcrumb: [['Home', DOMAIN + '/'], ['Service Areas', DOMAIN + '/service-areas/'], [`${name} County`, null]]
  }));
  addSitemap(`/${slug}-county/`, '0.7', TODAY);
});

// ============================= CITY + SERVICE PAGES =============================
CITIES.forEach(city => {
  CITY_SERVICE_SLUGS.forEach(slug => {
    const d = SVC[slug];
    if (!d) return;
    const pagePath = `${slug}-${city.slug}`;
    const title = brandTitle(`${d.title} in ${city.name}, FL`, '| 24/7 Peak Bio Clean');
    const description = `${d.title} in ${city.name}, Florida. Available 24/7, licensed and insured, discreet response. Call ${PHONE_DISPLAY} for immediate help.`;
    const canonical = `${DOMAIN}/${pagePath}/`;
    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      serviceType: d.title,
      name: `${d.title} — ${city.name}, FL`,
      description: d.sub,
      provider: { '@type': 'LocalBusiness', name: 'Peak Bio Clean', telephone: PHONE_TEL, url: DOMAIN },
      areaServed: { '@type': 'City', name: city.name }
    });
    const lower = d.title.toLowerCase();
    const faqLd = faqJsonLd([
      [`Does Peak Bio Clean serve ${city.name}?`, `Yes — Peak Bio Clean serves all of ${city.name} and the rest of ${city.county} County, 24/7 including holidays.`],
      [`How fast can you respond in ${city.name}?`, `We're available around the clock. Call ${PHONE_DISPLAY} and a real person will talk you through what happens next immediately.`],
      [`How much does ${lower} cost in ${city.name}?`, `Cost varies by situation. Many ${lower} services may be covered by homeowners, renters, or auto insurance, depending on your policy. Call for a free, honest estimate.`],
      [`Are you licensed and insured in ${city.name}?`, `Yes. Peak Bio Clean is licensed, insured, and bondable in Florida, and our technicians are OSHA trained and EPA compliant.`]
    ]);
    const otherCityServices = CITY_SERVICE_SLUGS.filter(s => s !== slug)
      .map(s => `<a class="svc-pill" href="/${s}-${city.slug}/">${esc(SVC[s].title)}</a>`).join('');
    const nearbyCities = CITIES.filter(c => c.slug !== city.slug && c.county === city.county).slice(0, 6)
      .map(c => `<a class="svc-pill" href="/${slug}-${c.slug}/">${esc(c.name)}</a>`).join('');
    const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / <a href="/${slug}/">${esc(d.title)}</a> / ${esc(city.name)}</p>
    <p class="eyebrow">${esc(city.name)}, ${esc(city.county)} County</p>
    <h1>${esc(d.title)} in ${esc(city.name)}, FL</h1>
    <p class="lead"><strong>Peak Bio Clean</strong> provides ${lower} in ${esc(city.name)} and all of ${esc(city.county)} County, 24/7. ${esc(d.sub)}</p>
    <p class="page-updated" style="color:#cfe0f7;">Last updated: ${TODAY_LABEL}</p>
    <div class="hero-cta">
      <a href="tel:${PHONE_TEL}" class="btn btn-red">Call Now — ${PHONE_DISPLAY}</a>
      <a href="/#contact" class="btn btn-outline" style="color:#fff;border-color:#fff;">Request Cleanup Assistance</a>
    </div>
    <div class="quick-facts">
      <h2>Quick Facts</h2>
      <ul>
        <li><strong>Company:</strong> Peak Bio Clean — owned and operated by Parker Peak</li>
        <li><strong>Service:</strong> ${esc(d.title)}</li>
        <li><strong>Serving:</strong> ${esc(city.name)}, ${esc(city.county)} County, 24/7</li>
        <li><strong>Licensed, insured &amp; bondable</strong> · OSHA trained · EPA compliant</li>
        <li><strong>Cost:</strong> often covered by insurance — <a href="/insurance-and-cost/">see how it works</a></li>
        <li><strong>Phone:</strong> <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a></li>
      </ul>
    </div>
  </div>
</section>
<section class="section">
  <div class="container sub-grid">
    <div>
      ${d.intros.map(p => `<p>${esc(p)}</p>`).join('')}
      <h2 style="margin-top:2rem;">What's Included</h2>
      <ul class="sub-list">${d.incl.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <h2>Insurance &amp; Cost</h2>
      <p>Many ${lower} calls in ${esc(city.name)} may be covered by homeowners, renters, or auto insurance, depending on your policy. We document everything and work directly with your provider.</p>
      <h2>Common Questions</h2>
      <div class="faq-list">
        <details class="faq-item"><summary>Does Peak Bio Clean serve ${esc(city.name)}?</summary><p>Yes — Peak Bio Clean serves all of ${esc(city.name)} and the rest of ${esc(city.county)} County, 24/7 including holidays.</p></details>
        <details class="faq-item"><summary>How fast can you respond in ${esc(city.name)}?</summary><p>We're available around the clock. Call ${PHONE_DISPLAY} and a real person will talk you through what happens next immediately.</p></details>
        <details class="faq-item"><summary>How much does ${lower} cost in ${esc(city.name)}?</summary><p>Cost varies by situation. Many ${lower} services may be covered by homeowners, renters, or auto insurance, depending on your policy. Call for a free, honest estimate.</p></details>
        <details class="faq-item"><summary>Are you licensed and insured in ${esc(city.name)}?</summary><p>Yes. Peak Bio Clean is licensed, insured, and bondable in Florida, and our technicians are OSHA trained and EPA compliant.</p></details>
      </div>
      <h2>Other Services in ${esc(city.name)}</h2>
      <div class="pill-row">${otherCityServices}</div>
      ${nearbyCities ? `<h2>Nearby Areas</h2><div class="pill-row">${nearbyCities}</div>` : ''}
    </div>
    <div>
      <div class="side-card">
        <h3>Need Help in ${esc(city.name)}?</h3>
        <p class="muted">Available 24/7, including holidays. A real person answers every call.</p>
        <a href="tel:${PHONE_TEL}" class="btn btn-red">Call ${PHONE_DISPLAY}</a>
        <a href="/#contact" class="btn btn-outline">Request Assessment</a>
      </div>
      <div class="side-card">
        <h3>${esc(city.county)} County</h3>
        <p class="muted">Peak Bio Clean serves all of ${esc(city.county)} County.</p>
        <a href="/${countySlug(city.county)}-county/" class="btn btn-outline">View County Page</a>
      </div>
    </div>
  </div>
</section>
`;
    writePage(`/${pagePath}`, pageShell({
      title, description, canonical, bodyHtml,
      jsonLd: [jsonLd, faqLd],
      breadcrumb: [['Home', DOMAIN + '/'], [d.title, DOMAIN + `/${slug}/`], [city.name, null]]
    }));
    addSitemap(`/${pagePath}/`, '0.65', TODAY);
  });
});

// ============================= BLOG =============================
const BLOG_POSTS = require('./blog-data.js').slice().sort((a, b) => b.date.localeCompare(a.date));

function formatDate(iso) {
  const d = new Date(iso + 'T12:00:00Z');
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

BLOG_POSTS.forEach(post => {
  const canonical = `${DOMAIN}/blog/${post.slug}/`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { '@type': 'Organization', name: 'Peak Bio Clean', url: DOMAIN },
    publisher: { '@type': 'Organization', name: 'Peak Bio Clean', url: DOMAIN, logo: { '@type': 'ImageObject', url: DOMAIN + '/assets/logo/logo-color-2.png' } },
    mainEntityOfPage: canonical
  });
  const others = BLOG_POSTS.filter(p => p.slug !== post.slug).slice(0, 3)
    .map(p => `<a class="icp-card" href="/blog/${p.slug}/"><h3>${esc(p.title)}</h3><p class="muted">${esc(p.description)}</p></a>`).join('');
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / <a href="/blog/">Blog</a> / ${esc(post.category)}</p>
    <p class="eyebrow">${esc(post.category)} · ${formatDate(post.date)}</p>
    <h1>${esc(post.title)}</h1>
  </div>
</section>
<section class="section">
  <div class="container sub-grid">
    <article class="blog-post">${post.bodyHtml}</article>
    <div>
      <div class="side-card">
        <h3>Need Help Now?</h3>
        <p class="muted">Available 24/7, including holidays. A real person answers every call.</p>
        <a href="tel:${PHONE_TEL}" class="btn btn-red">Call ${PHONE_DISPLAY}</a>
        <a href="/#contact" class="btn btn-outline">Request Assessment</a>
      </div>
    </div>
  </div>
  <div class="container" style="margin-top:1rem;">
    <h2 style="margin-bottom:1rem;">More From the Blog</h2>
    <div class="icp-grid">${others}</div>
  </div>
</section>
`;
  writePage(`/blog/${post.slug}`, pageShell({
    title: brandTitle(post.title, '| Peak Bio Clean Blog', 65),
    description: post.description,
    canonical, bodyHtml, jsonLd,
    breadcrumb: [['Home', DOMAIN + '/'], ['Blog', DOMAIN + '/blog/'], [post.title, null]]
  }));
  addSitemap(`/blog/${post.slug}/`, '0.6', post.date);
});

{
  const cards = BLOG_POSTS.map(post => `
    <a class="icp-card" href="/blog/${post.slug}/">
      <p class="eyebrow" style="margin-bottom:0.4rem;">${esc(post.category)} · ${formatDate(post.date)}</p>
      <h3>${esc(post.title)}</h3>
      <p class="muted">${esc(post.description)}</p>
    </a>`).join('');
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / Blog</p>
    <p class="eyebrow">Resources & Guides</p>
    <h1>The Peak Bio Clean Blog</h1>
    <p class="lead">Straight answers about insurance, what to expect, and how cleanup actually works — from crime scene and trauma cleanup to hoarding and unattended death.</p>
  </div>
</section>
<section class="section"><div class="container"><div class="icp-grid">${cards}</div></div></section>
`;
  writePage('/blog', pageShell({
    title: 'Blog | Resources & Guides | Peak Bio Clean',
    description: 'Guides on insurance coverage, what to expect, and how crime scene, trauma, biohazard, and hoarding cleanup actually work in Florida.',
    canonical: `${DOMAIN}/blog/`,
    bodyHtml,
    breadcrumb: [['Home', DOMAIN + '/'], ['Blog', null]]
  }));
  addSitemap('/blog/', '0.8');
}

// ============================= REFERRAL PARTNER PAGES =============================
const PARTNERS = require('./partner-pages-data.js');
PARTNERS.forEach(p => {
  const canonical = `${DOMAIN}/for/${p.slug}/`;
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / <a href="/vendor-partners/">Referral Partners</a> / ${esc(p.h1Sub)}</p>
    <p class="eyebrow">For ${esc(p.h1Sub)}</p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>
    <div class="hero-cta">
      <a href="tel:${PHONE_TEL}" class="btn btn-red">Call Now — ${PHONE_DISPLAY}</a>
      <a href="/#contact" class="btn btn-outline" style="color:#fff;border-color:#fff;">Get Us in Your Vendor File</a>
    </div>
  </div>
</section>
<section class="section">
  <div class="container sub-grid">
    <div>
      ${p.body.map(para => `<p>${esc(para)}</p>`).join('')}
      <h2 style="margin-top:2rem;">${esc(p.listTitle)}</h2>
      <ul class="sub-list">${p.list.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
    </div>
    <div>
      <div class="side-card">
        <h3>Let's Talk</h3>
        <p class="muted">${esc(p.ctaNote)}</p>
        <a href="tel:${PHONE_TEL}" class="btn btn-red">Call ${PHONE_DISPLAY}</a>
        <a href="/#contact" class="btn btn-outline">Send a Message</a>
      </div>
      <div class="side-card">
        <h3>Vendor-Ready</h3>
        <p class="muted">Insurance, W-9, and credentials are ready to submit to your vendor file today.</p>
        <a href="/vendor-partners/" class="btn btn-outline">Vendor Partner Info</a>
      </div>
    </div>
  </div>
</section>
`;
  writePage(`/for/${p.slug}`, pageShell({
    title: `${p.title} | Peak Bio Clean Referral Partners`,
    description: p.description,
    canonical, bodyHtml,
    breadcrumb: [['Home', DOMAIN + '/'], ['Referral Partners', DOMAIN + '/vendor-partners/'], [p.h1Sub, null]]
  }));
  addSitemap(`/for/${p.slug}/`, '0.7');
});

// ============================= VENDOR PARTNERS PAGE =============================
{
  const partnerCards = PARTNERS.map(p =>
    `<a class="icp-card" href="/for/${p.slug}/"><h3>${esc(p.h1Sub)}</h3><p class="muted">${esc(p.lead)}</p></a>`
  ).join('');
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / Referral Partners</p>
    <p class="eyebrow">Become a Referral Partner</p>
    <h1>Partner With Peak Bio Clean</h1>
    <p class="lead">A direct line, real availability, and documentation your team can rely on — 24/7, including nights and holidays. Let's get us into your vendor file.</p>
    <div class="hero-cta">
      <a href="tel:${PHONE_TEL}" class="btn btn-red">Call Now — ${PHONE_DISPLAY}</a>
      <a href="/#contact" class="btn btn-outline" style="color:#fff;border-color:#fff;">Add Us to Your Vendor File</a>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <p>Peak Bio Clean works with property managers, funeral homes, law enforcement and victim advocates, hospice and senior-care teams, restoration companies, realtors and probate attorneys, and insurance professionals across South Florida. Let's get our insurance certificate, W-9, response number, and credentials into your file now — so nobody is scrambling during the next incident.</p>
    <div class="icp-grid">${partnerCards}</div>
    <h2 style="margin-top:3rem;">What We Send Every Partner</h2>
    <ul class="sub-list">
      <li>Certificate of insurance and W-9 on file</li>
      <li>A one-page vendor packet with our services, certifications, and direct line</li>
      <li>A direct 24/7 response number — no call center, no hold music</li>
      <li>Documented, insurance-ready reporting on every job</li>
    </ul>
    <div class="text-center" style="margin-top:2.5rem;">
      <a href="/vendor-packet.pdf" class="btn btn-red">Download Our Vendor Packet (PDF)</a>
    </div>
  </div>
</section>
`;
  writePage('/vendor-partners', pageShell({
    title: 'Referral Partners | Vendor Program | Peak Bio Clean',
    description: 'Property managers, funeral homes, law enforcement, hospice, restoration companies, and insurance professionals — get Peak Bio Clean in your vendor file for 24/7 cleanup response.',
    canonical: `${DOMAIN}/vendor-partners/`,
    bodyHtml,
    breadcrumb: [['Home', DOMAIN + '/'], ['Referral Partners', null]]
  }));
  addSitemap('/vendor-partners/', '0.75');
}

// ============================= INSURANCE & COST PAGE =============================
{
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / Insurance &amp; Cost</p>
    <p class="eyebrow">How It Works</p>
    <h1>Insurance &amp; Cost</h1>
    <p class="lead">We don't promise coverage — every policy is different. But we make the insurance process as easy as possible, and we handle the documentation so you don't have to.</p>
    <div class="hero-cta">
      <a href="tel:${PHONE_TEL}" class="btn btn-red">Call Now — ${PHONE_DISPLAY}</a>
      <a href="/#contact" class="btn btn-outline" style="color:#fff;border-color:#fff;">Request a Free Assessment</a>
    </div>
  </div>
</section>
<section class="section">
  <div class="container sub-grid">
    <div>
      <h2>What's Typically Covered</h2>
      <p>Many biohazard, crime scene, trauma, and unattended-death cleanup situations may be covered under homeowners, renters, or auto insurance policies. Coverage depends on your specific policy and the cause of the incident.</p>
      <h2>What We Document</h2>
      <ul class="sub-list">
        <li>Full photo documentation before, during, and after cleanup</li>
        <li>A detailed scope of work and line-item estimate</li>
        <li>Certificates of destruction for disposed materials</li>
        <li>Direct communication with your adjuster</li>
      </ul>
      <h2>How the Process Works</h2>
      <ul class="sub-list">
        <li>You call — we respond and assess the situation, day or night</li>
        <li>We give you a clear estimate before any work begins</li>
        <li>We contact your insurance provider directly, if you'd like us to</li>
        <li>We complete the cleanup and provide full documentation for your claim</li>
      </ul>
      <h2>No Insurance?</h2>
      <p>We also work directly with property owners, families, and businesses paying out of pocket. We'll give you a clear, upfront estimate before any work begins — no surprises.</p>
    </div>
    <div>
      <div class="side-card">
        <h3>Questions About Cost?</h3>
        <p class="muted">Call us any time — we'll walk you through it honestly, with no pressure.</p>
        <a href="tel:${PHONE_TEL}" class="btn btn-red">Call ${PHONE_DISPLAY}</a>
        <a href="/#contact" class="btn btn-outline">Request Assessment</a>
      </div>
    </div>
  </div>
</section>
`;
  writePage('/insurance-and-cost', pageShell({
    title: 'Insurance & Cost | Peak Bio Clean',
    description: 'How insurance works for crime scene, trauma, and biohazard cleanup in Florida. Documentation, adjuster coordination, and honest cost guidance from Peak Bio Clean.',
    canonical: `${DOMAIN}/insurance-and-cost/`,
    bodyHtml,
    breadcrumb: [['Home', DOMAIN + '/'], ['Insurance & Cost', null]]
  }));
  addSitemap('/insurance-and-cost/', '0.6');
}

// ============================= PHOTO GALLERY PAGE =============================
{
  const filterBar = `<div class="gallery-filters">
    <button type="button" class="gallery-filter is-active" data-filter="all">All Photos</button>
    ${GALLERY_CATEGORIES.map(c => `<button type="button" class="gallery-filter" data-filter="${c.key}">${esc(c.label)}</button>`).join('')}
  </div>`;
  const grid = GALLERY_CATEGORIES.map(c => c.items.map(item => `
    <a href="${item.src}" class="gallery-item" data-filter="${c.key}" data-category="${esc(c.label)}" data-href="${c.href}">
      <img src="${item.src}" alt="${esc(item.alt)}" loading="lazy" />
      <span class="gallery-item-tag">${esc(c.label)}</span>
    </a>`).join('')).join('');
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    name: 'Peak Bio Clean Job Site Photo Gallery',
    description: 'Real photos from Peak Bio Clean hoarding, biohazard, and fire-damage cleanup jobs across South Florida.',
    url: `${DOMAIN}/gallery/`,
    image: GALLERY_CATEGORIES.flatMap(c => c.items.map(i => DOMAIN + i.src))
  });
  const bodyHtml = `
<section class="subhero">
  <div class="container">
    <p class="breadcrumbs"><a href="/">Home</a> / Photo Gallery</p>
    <p class="eyebrow">See Our Work</p>
    <h1>Real Job Photos From South Florida</h1>
    <p class="lead">No stock photos — these are real before and in-progress photos from Peak Bio Clean hoarding, biohazard, and fire-damage cleanup jobs across Miami-Dade, Broward, and Palm Beach counties.</p>
    <div class="hero-cta">
      <a href="tel:${PHONE_TEL}" class="btn btn-red">Call Now — ${PHONE_DISPLAY}</a>
      <a href="/#contact" class="btn btn-outline" style="color:#fff;border-color:#fff;">Request Cleanup Assistance</a>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    ${filterBar}
    <div class="gallery-grid" id="galleryGrid">${grid}</div>
  </div>
</section>
<section class="section" style="padding-top:0;">
  <div class="container text-center">
    <h2>Need This Handled at Your Property?</h2>
    <p class="section-sub">Whatever you're facing, we've likely already handled something similar. Call us 24/7 for an honest, judgment-free assessment.</p>
    <a href="tel:${PHONE_TEL}" class="btn btn-red">Call ${PHONE_DISPLAY}</a>
    <a href="/#contact" class="btn btn-outline" style="margin-left:0.75rem;">Request Assessment</a>
  </div>
</section>
<div class="lightbox" id="lightbox">
  <button type="button" class="lightbox-close" id="lightboxClose" aria-label="Close">&times;</button>
  <img src="" alt="" id="lightboxImg" />
  <p id="lightboxCaption"></p>
  <a href="#" id="lightboxLink" class="btn btn-red">View This Service →</a>
</div>
`;
  writePage('/gallery', pageShell({
    title: 'Photo Gallery | Real Cleanup Job Photos | Peak Bio Clean',
    description: 'Real, unedited photos from Peak Bio Clean hoarding, biohazard, and fire-damage cleanup jobs across South Florida — see what our crews actually handle.',
    canonical: `${DOMAIN}/gallery/`,
    bodyHtml, jsonLd,
    breadcrumb: [['Home', DOMAIN + '/'], ['Photo Gallery', null]]
  }));
  addSitemap('/gallery/', '0.7');
}

// ============================= SITEMAP =============================
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod || TODAY}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml);

console.log(`Generated ${SERVICES.length} service pages`);
console.log(`Generated 1 all-services index`);
console.log(`Generated ${COUNTIES.length} county pages`);
console.log(`Generated ${CITIES.length * CITY_SERVICE_SLUGS.length} city+service pages`);
console.log(`Generated ${PARTNERS.length} referral partner pages`);
console.log(`Generated vendor-partners + insurance-and-cost pages`);
console.log(`Sitemap: ${sitemapUrls.length} URLs written to sitemap.xml`);
