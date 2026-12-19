# Verification report — 2026-12-19

All checks ran against the generated site served locally (`python3 -m http.server 8765` from the repo root) in the build sandbox. The live domain is not reachable from that environment, so nothing here was tested on peakbioclean.com itself.

## Commands
```
node scripts/generate-pages.js                     # 255 pages written, 253 in sitemap
node scripts/seo-inventory.js docs/redesign/seo-inventory-after --issues
node scripts/test-contact-api.js                   # stubbed mail transport, sends nothing
NODE_PATH=$(npm root -g):<dir with axe-core> node scripts/test-ui.js   # needs local server on :8765
```

## Results
| Check | Result |
|---|---|
| SEO crawl (`seo-inventory-after.json`) | Sitemap URLs missing on disk 0 · non-self canonicals 0 · noindex pages in sitemap 0 · indexable pages missing from sitemap 0 · orphan pages 0 · pages without exactly one H1 0 · titles >60 chars 0 (was 20) · descriptions >160 chars 0 (was 19) · duplicate titles 0 · invalid JSON-LD 0 · broken internal links 0 |
| URL preservation | 249 → 253 sitemap URLs; 0 removed; 4 added |
| API tests (`test-api-results.txt`) | 16/16 pass: missing credentials → 503 (no fake success), validation, legacy payload, honeypot, malformed JSON, no-JS form post → 303, header-injection protection, rate limit, SMTP failure → 502 |
| Browser tests (`test-ui-results.txt`) | 50/50 pass: form validation, focus, error and success states, UTM capture, events without PII, phone-click event, mobile menu, Escape key, keyboard dropdowns, skip link, gallery filter and lightbox, mobile bar not covering content, touch targets, and axe-core (WCAG 2.1 A/AA + best-practice) on 15 page types at 390px and 1366px |
| Horizontal overflow | None on any tested page or viewport |

## Lab performance (Playwright/Chromium, local server, no throttling)
These are local lab numbers. Real-world Core Web Vitals require field data from Search Console or CrUX after release.

| Page | Viewport | Before KB / requests | After KB / requests | Mobile hero bottom (before → after) |
|---|---|---|---|---|
| / | mobile | 1120 / 13 | 137 / 5 | 1287 → 726 px |
| / | desktop | 3255 / (hero video) | 168 / 6 | |
| /biohazard-cleanup/ | mobile | ~190–270 | 204 / 8 (includes job-photo thumbnails) | ~1050–1180 → 605 px |
| /hoarding-cleanup-fort-lauderdale/ | mobile | ~190–270 | 96 / 4 | → 605 px |
| /broward-county/ | mobile | ~190–270 | 101 / 4 | → 611 px |

CLS was 0 in all after-runs. The removals that account for most of the savings: the 1.7 MB hero video, the Google Fonts requests (system font stack now), about 38 KB of CSS inlined on every page (now one cached 24 KB file), the JavaScript-injected menus, and full-size gallery images (640px thumbnails now). Raw data: `perf-before.json`, `perf-after.json`.

Full mobile pages are longer than before (homepage 10,968 → about 14,000 px) because the brief's 13 homepage sections and the service-page template add content. The first screen is now much shorter, and every page has the sticky call/estimate bar.

## Screenshots
`screenshots/` holds before/after captures of the homepage (mobile and desktop) and a service page (mobile).

## Not verified (needs live access)
- www → non-www redirect behavior on Vercel
- Real email/SMS delivery from the production function (needs a test you approve, so your inbox isn't flooded)
- Search Console indexing, field Core Web Vitals, and Rich Results Test on the live URLs
