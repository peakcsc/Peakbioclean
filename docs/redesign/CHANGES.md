# Change summary

## Site-wide
- New design system in `assets/css/site.css`: navy/white with a restrained red accent, system fonts, accessible focus states, and 44px+ touch targets.
- Server-rendered header with grouped menus (Services, Service Areas, Insurance & Cost, About, Resources, Contact) and a desktop call button. Menus are now plain HTML links that search engines can crawl.
- New footer with the descriptor, phone and email, service and company links, the three county pages, and the privacy policy.
- Sticky mobile bar: "Call 24/7" plus "Free Estimate" (jumps to the form on the page, otherwise `/contact/`).
- `assets/js/site.js` replaces `assets/js/nav.js`: menu, form, analytics events, gallery, video.
- Removed: AI hero video and AI hero image, agency logo marquee, animated counters, unattributed testimonial, Google Fonts, invented geo coordinates, and unverifiable claims ("certified", "licensed & bondable", "OSHA certified", "hospital-grade", "rebuilding/repairs", "All of Florida").
- Optimized 640px thumbnails for all real job photos (`assets/photos/thumbs/`).

## Homepage
Rebuilt in the brief's 13-part order. The H1 is "Biohazard Cleanup & Specialty Cleaning in South Florida". There is no form in the hero anymore, so the mobile hero is about 45% shorter; the estimate form is at `#estimate`.

## Service pages (53)
New template: situations, what's included and not included, what to expect, process, real photos where available, cost factors, insurance note, FAQs (with schema), county and city links, related services, a sidebar call card, and an in-page estimate form with the service preselected. Fourteen priority services have new, service-specific content (`scripts/service-content.js`). Water, mold, and property-damage pages carry a scope/licensing notice. Two titles were adjusted: "Water Damage Cleanup & Drying" and "Fire & Soot Damage Cleanup".

## Local pages
- `/service-areas/`: county cards, "also serving" lists, and a full city × service directory table.
- County pages: local context, a city table, grouped services, FAQs, and the form.
- 165 city pages: kept at the same URLs, with a city-specific local note, safety/scope notices, process, FAQs, nearby links, and the form.

## New pages
`/about/`, `/contact/`, `/help-guide/`, `/privacy-policy/`, and `/thank-you/` (noindex, used by browsers without JavaScript). Vehicle interior deep cleaning is staged, not published.

## Updated pages
Insurance & cost (much expanded), services index (grouped), gallery (accessible filters and lightbox, thumbnails), blog index and posts (shorter search titles for 11 posts, fixed contact links, two softened claims), referral partner pages (claims softened, title/description lengths fixed), and `llms.txt`.

## Lead form and API (`api/contact.js`)
New fields (ZIP/city, preferred contact, optional email and note), page and UTM capture, honeypot, rate limit, validation, and no-JS fallback. It never reports success unless the email actually sent. It still accepts the old payload, and the sender name is fixed ("Peak Bio Clean Website").

## SEO plumbing
`sitemap.xml` uses content-based lastmod (`scripts/lastmod.json`) and drops the changefreq/priority fields. Breadcrumb, Service, FAQPage, LocalBusiness, WebSite, BlogPosting, AboutPage, ContactPage, ImageGallery, and ItemList schema are all valid JSON. Every title is ≤60 characters and every description ≤160.

## Tooling
`scripts/seo-inventory.js` (crawl + issue report), `scripts/test-contact-api.js`, `scripts/test-ui.js`, and `.vercelignore` (excludes `docs/`).
