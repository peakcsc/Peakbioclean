# Redesign implementation checklist

Status key: **Done** · **Already satisfied** · **N/A** (with reason) · **Blocked** (with prerequisite)

Pre-redesign commit (rollback point): `8d7d055`. Verified locally on 2026-12-19. See `VERIFICATION.md`.

## Identity and guardrails
| Requirement | Status | Notes |
|---|---|---|
| Keep company name, domain, social profiles, and Google Business Profile name | Done | Name stays "Peak Bio Clean" (your Dec 2026 instruction). The brief writes "Peak BioClean"; see owner follow-up #1. |
| Use the descriptor "Biohazard Cleanup & Specialty Cleaning" and the approved supporting line | Done | Used in the homepage H1/lead, footer, About page, schema description, and llms.txt. |
| Original design (competitor site used only as a structural reference) | Done | No competitor code, text, images, or styling copied. The competitor site was unreachable from the build sandbox. |
| No fabricated claims, badges, numbers, testimonials | Done | Removed: agency logo marquee (OSHA/EPA/FL DOH logos implied endorsement), animated counters (100+ families, etc.), the unattributed 5-star testimonial, "certified", "licensed & bondable", "OSHA certified", "hospital-grade", and "rebuilding/repairs" claims. |

## Baseline and inventory
| Requirement | Status | Notes |
|---|---|---|
| Baseline URL/SEO inventory (CSV + JSON) | Done | `seo-inventory-before.*` (249 URLs) and `seo-inventory-after.*` (253 URLs). Script: `scripts/seo-inventory.js`. |
| Do not claim Search Console checks | Done | No Search Console access from this environment. |
| Preserve redirects and canonical fixes | Done | All canonicals self-referencing, non-www, https. No URLs removed or renamed, so no redirect map is needed. |
| Locate and preserve lead forms and integrations | Done | `api/contact.js` (Gmail SMTP + SMS gateway) kept and extended; backward compatible with the old payload. |

## Design and accessibility
| Requirement | Status | Notes |
|---|---|---|
| Deep navy, white/neutral, restrained red accent | Done | `assets/css/site.css` (shared and cached, about 24 KB). |
| Preserve the real logo | Done | Approved logo, unchanged. |
| No stock/AI images presented as Peak jobs | Done | Removed the AI hero video (it had a visible watermark) and the AI hero image. Only owner job photos are used. Uncertain-provenance photos are not used on new pages (owner follow-up #6). |
| No graphic imagery | Done | |
| Mobile click-to-call + estimate bar that doesn't cover content | Done | Tested: page end reachable, form submit button not obscured. |
| Labels, focus states, contrast, touch targets | Done | axe-core WCAG 2.1 A/AA + best-practice: 0 violations on 15 page types × 2 viewports. |
| Short mobile hero | Done | Mobile hero bottom edge: home 1,287 → 726 px; subpages ~1,050–1,180 → ~605 px. |

## Homepage (13 parts)
| Part | Status |
|---|---|
| Header with grouped, crawlable menus | Done (server-rendered; old menus were injected by JavaScript) |
| Hero: H1, Call Now + Request a Confidential Estimate, real photo | Done |
| Verifiable trust signals only | Done (24/7, owner-operated, discreet, written estimate, service counties) |
| Service categories: Emergency Cleanup + Specialty Cleaning | Done |
| Why Peak | Done |
| How it works | Done (5 steps) |
| Owner/team intro linking to About | Done |
| Real-photo gallery | Done |
| Insurance/cost (no coverage guarantees) | Done |
| County service areas with city links | Done |
| FAQ (+ FAQPage schema) | Done |
| Confidential estimate form | Done |
| Footer with privacy policy | Done |

## Services
| Requirement | Status | Notes |
|---|---|---|
| Emergency / Specialty grouping | Done | `scripts/service-content.js`. Water, mold, fire, storm, sewage, chemical, drug/meth lab, and medical waste pages sit in a third group, "Water, Mold & Property Damage". They are kept live (existing indexed URLs) but are not promoted on the homepage, and each page carries a scope/licensing notice. Scope is for you to confirm (owner follow-up #4). |
| Service template: unique title/meta, one H1, situations, included/excluded, expectations, process, cost factors, FAQs, call + in-page form, county/city links, related services, breadcrumbs, canonical, schema | Done | All 53 service pages. 14 priority services have detailed written content; others use the shared template. |
| Compassionate, non-graphic language; no DIY advice for infectious material | Done | Safety notice on emergency pages says not to clean bodily fluids yourself. |
| `/vehicle-interior-deep-cleaning/` | Blocked: needs owner confirmation that the service is ready to sell | Built and staged (noindex, not linked, not in sitemap) at `docs/redesign/staging/vehicle-interior-deep-cleaning/`. To publish: set `VEHICLE_INTERIOR_LIVE = true` in `scripts/generate-pages.js` and regenerate. |

## Local SEO
| Requirement | Status | Notes |
|---|---|---|
| Useful /service-areas/ directory | Done | County cards, "also serving" communities, and a 15-city × 11-service link table. |
| No new thin or doorway pages | Done | No new city pages. The existing 165 city pages were kept (no mass deletion or noindex, per brief) and improved with local context, in-page forms, and nearby links. |
| No invented offices, response times, or reviews | Done | "Response time" wording changed to "we'll give you a realistic arrival estimate". |

## Pages and trust
| Requirement | Status | Notes |
|---|---|---|
| About/owner page from real facts | Done (owner photo/bio pending) | `/about/`. No invented history. Owner follow-up #3. |
| Consistent contact details | Done | (407) 758-0682 and info@peakbioclean.com site-wide. |
| Expanded insurance & cost page | Done | Payment sources, cost factors, documentation, FAQs; mentions Florida's Bureau of Victim Compensation in general terms, without dollar figures. |
| Original help guide | Done | `/help-guide/`: safe, general, includes 911 and 988. |
| Remove ambiguous counters / unverified figures | Done | |
| Genuine reviews only, with provenance | N/A for now | No reviews with verifiable provenance were available. The old testimonial was removed. Owner follow-up #5. |
| Contact page, privacy policy | Done | `/contact/`, `/privacy-policy/` (have it reviewed; owner follow-up #10). |

## Forms and tracking
| Requirement | Status | Notes |
|---|---|---|
| Reuse the existing stack | Done | Same Vercel function and Gmail credentials. |
| Fields: name, phone, ZIP/city, service, preferred contact, optional email/note | Done | |
| Privacy notice (no medical details or photos) | Done | |
| Accessible validation, success and failure states | Done | Inline errors, focus management, live region. Never shows success unless the server confirms. |
| Spam protection, rate limit, server-side validation | Done | Honeypot, 5 requests per 10 min per IP (per warm instance), length limits, header-injection protection. |
| Preserve UTMs | Done | Stored for the browser session and sent with the lead email. |
| Separate phone-click and successful-submission events, no PII | Done | `phone_click`, `lead_form_start`, `lead_submit_success`, `lead_submit_error` are pushed to `dataLayer`. They are delivered nowhere until analytics is installed (owner follow-up #7). |
| Test without flooding the owner | Done | API tested with a stubbed mail transport; the browser test mocks the API. No real emails or texts were sent. |
| No fake success without credentials | Done | Missing credentials return 503; the form shows an error with the phone number. |
| Works without JavaScript | Done | Plain form post → `/thank-you/` (noindex). |

## Technical SEO
| Requirement | Status | Notes |
|---|---|---|
| Preserve domain, host, and slugs | Done | 0 URLs removed. 4 added (`/about/`, `/contact/`, `/help-guide/`, `/privacy-policy/`). |
| Sitemap lists only canonical, indexable, 200 URLs | Done | 253 URLs. Checked: none missing on disk, none noindexed, no indexable page missing. |
| No manufactured lastmod | Done | `scripts/lastmod.json` hashes each page's main content; lastmod only changes when content changes. This release legitimately updates most pages. Blog posts keep their publish dates unless their content changed. |
| Valid schema; no invented address, ratings, geo, or licenses | Done | Removed the invented `ICBM` coordinates, geo meta, "Certified/licensed/bondable" schema text, and the employee entry. 0 invalid JSON-LD blocks. |
| Titles ≤60, descriptions ≤160 | Done | Was 20 overlong titles and 19 overlong descriptions; now 0 and 0. |
| Measured performance improvement | Done | Home (mobile) 1,120 KB → 137 KB; requests 13 → 5. See `VERIFICATION.md`. |
| Secrets server-side only | Done | No secrets in the repo, client code, or docs. |
| `.vercelignore` for `docs/` | Done | Vercel's docs don't make clear whether Git deployments honor it. The docs contain no secrets either way. |

## External / owner-only
| Item | Status |
|---|---|
| Google Business Profile, citations, reviews, Search Console, analytics ID, Vercel env vars, www redirect check | Blocked: owner access needed. See `OWNER-FOLLOW-UP.md`. |
| Production release | Blocked: owner authorization. Pushed to the review branch only; see `DEPLOYMENT.md`. |
