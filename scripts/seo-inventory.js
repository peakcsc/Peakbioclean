#!/usr/bin/env node
/* Crawls the generated static site on disk and writes a machine-readable SEO inventory
   (JSON + CSV): URL, status, title, description, H1s, canonical, robots, lang, JSON-LD types,
   sitemap membership, and internal link counts. Also reports broken internal links.
   Run: node scripts/seo-inventory.js <outBaseName>   e.g. docs/redesign/seo-inventory-before */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DOMAIN = 'https://peakbioclean.com';
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dashboard', 'docs', 'api', 'scripts', 'seo', 'brand']);
const out = process.argv[2] || 'docs/redesign/seo-inventory';

function walk(dir, acc) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = path.relative(ROOT, full);
    if (fs.statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(rel.split(path.sep)[0])) walk(full, acc);
    } else if (name === 'index.html') acc.push(full);
  }
  return acc;
}

const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const strip = s => decode(s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
const first = (re, s) => { const m = s.match(re); return m ? m[1] : ''; };

const sitemap = fs.existsSync(path.join(ROOT, 'sitemap.xml')) ? fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8') : '';
const sitemapSet = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));

const files = walk(ROOT, []);
const pages = files.map(f => {
  const rel = path.relative(ROOT, path.dirname(f)).split(path.sep).join('/');
  const urlPath = rel ? `/${rel}/` : '/';
  const html = fs.readFileSync(f, 'utf8');
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '');
  const h1s = [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m => strip(m[1]));
  const ldTypes = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => {
    try { const j = JSON.parse(m[1]); return [].concat(j).map(x => x['@type']).join('+'); } catch (e) { return 'INVALID_JSON'; }
  });
  const links = [...body.matchAll(/href="(\/[^"#?]*)/g)].map(m => m[1]).filter(h => !/\.[a-z0-9]{2,5}$/i.test(h));
  const forms = (html.match(/data-quote-form/g) || []).length;
  return {
    url: DOMAIN + urlPath,
    path: urlPath,
    status: 200,
    lang: first(/<html[^>]*lang="([^"]+)"/, html),
    title: decode(first(/<title>([\s\S]*?)<\/title>/, html)),
    description: decode(first(/<meta name="description" content="([^"]*)"/, html)),
    robots: first(/<meta name="robots" content="([^"]*)"/, html),
    canonical: first(/<link rel="canonical" href="([^"]*)"/, html),
    h1: h1s.join(' | '),
    h1Count: h1s.length,
    jsonLd: ldTypes.join(','),
    inSitemap: sitemapSet.has(DOMAIN + urlPath),
    internalLinksOut: new Set(links).size,
    leadForms: forms,
    _links: [...new Set(links)]
  };
});

const known = new Set(pages.map(p => p.path));
const inbound = {};
const broken = [];
pages.forEach(p => p._links.forEach(l => {
  const norm = l.endsWith('/') ? l : l + '/';
  if (known.has(norm)) inbound[norm] = (inbound[norm] || 0) + 1;
  else if (!fs.existsSync(path.join(ROOT, l))) broken.push({ from: p.path, to: l });
}));
pages.forEach(p => { p.internalLinksIn = inbound[p.path] || 0; delete p._links; });
pages.sort((a, b) => a.path.localeCompare(b.path));

const issues = {
  sitemapUrlsMissingOnDisk: [...sitemapSet].filter(u => !known.has(u.replace(DOMAIN, ''))),
  canonicalNotSelf: pages.filter(p => !/noindex/.test(p.robots) && p.canonical !== p.url).map(p => p.path),
  noindexInSitemap: pages.filter(p => /noindex/.test(p.robots) && p.inSitemap).map(p => p.path),
  indexableNotInSitemap: pages.filter(p => !/noindex/.test(p.robots) && !p.inSitemap).map(p => p.path),
  orphans: pages.filter(p => p.path !== '/' && p.internalLinksIn === 0 && !/noindex/.test(p.robots)).map(p => p.path),
  h1NotOne: pages.filter(p => p.h1Count !== 1).map(p => `${p.path} (${p.h1Count})`),
  titleOver60: pages.filter(p => p.title.length > 60).map(p => `${p.path} (${p.title.length})`),
  descOver160: pages.filter(p => p.description.length > 160).map(p => `${p.path} (${p.description.length})`),
  duplicateTitles: Object.entries(pages.reduce((m, p) => ((m[p.title] = (m[p.title] || 0) + 1), m), {})).filter(([, n]) => n > 1).map(([t, n]) => `${t} x${n}`),
  invalidJsonLd: pages.filter(p => p.jsonLd.includes('INVALID_JSON')).map(p => p.path),
  brokenInternalLinks: broken
};

const summary = {
  generated: new Date().toISOString(),
  pagesOnDisk: pages.length,
  sitemapUrls: sitemapSet.size,
  issueCounts: Object.fromEntries(Object.entries(issues).map(([k, v]) => [k, v.length]))
};

fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
fs.writeFileSync(path.join(ROOT, out + '.json'), JSON.stringify({ summary, issues, pages }, null, 2));
const cols = ['url', 'status', 'inSitemap', 'robots', 'canonical', 'title', 'description', 'h1', 'h1Count', 'jsonLd', 'internalLinksIn', 'internalLinksOut', 'leadForms', 'lang'];
const csvCell = v => `"${String(v).replace(/"/g, '""')}"`;
fs.writeFileSync(path.join(ROOT, out + '.csv'), [cols.join(','), ...pages.map(p => cols.map(c => csvCell(p[c])).join(','))].join('\n') + '\n');

console.log(JSON.stringify(summary, null, 2));
if (process.argv.includes('--issues')) console.log(JSON.stringify(issues, null, 2));
