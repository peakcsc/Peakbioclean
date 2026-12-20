# Owner follow-up list

These items need your input, your accounts, or facts only you can confirm. Nothing below was changed on any external account.

## Answered by owner (December 19, 2026)
- Name confirmed: "Peak Bio Clean".
- Credentials: owner-stated training in bloodborne pathogens, HAZWOPER, and OSHA safety. The Bloodborne Pathogens and HAZWOPER badges are shown. OSHA, EPA, and Florida DOH appear as text, not logos, because they are government marks and showing them implies endorsement.
- Restoration services confirmed: water damage, mold, and fire damage. These are now featured. Sewage, flood, storm/hurricane, chemical spill, drug/meth lab, and medical-waste pages still carry a scope notice.
- Bio: owner photo in the respirator is used; 6+ years of experience. The bio is limited to facts the owner provided.

## Please confirm or provide
1. ~~**Business name spelling.**~~ Answered. The brief writes "Peak BioClean"; the site uses "Peak Bio Clean", per your December instruction ("It's just going to be bio clean"). I kept "Peak Bio Clean". Tell me if you want "Peak BioClean" instead. It should match your Google Business Profile exactly.
2. **Credentials.** The old site said "licensed, insured & bondable", "OSHA certified", and "certified". I removed these because I couldn't verify them. If you have specific credentials (business insurance carrier, bloodborne pathogen/HAZWOPER training certificates, Florida DOH biomedical waste registration, mold licenses, etc.), send the names or numbers and I'll add accurate wording.
3. **About page.** A short owner bio (background, why you started Peak) and a real photo of yourself or your team.
4. **Scope of property-damage services.** Water, sewage, mold, fire/smoke, storm/hurricane, chemical spill, drug/meth lab, and medical-waste pages are still live but no longer featured. Confirm which you actually perform. Florida requires a mold remediator license for most mold jobs over 10 sq ft, and medical-waste transport has its own registration. Pages for services you don't offer should be redirected to a related page; I can do that once you decide.
5. **Reviews.** The old homepage had an unattributed 5-star "Satisfied Client" quote; it was removed. If you have real Google reviews, I can link to your profile, or quote reviews with the reviewer's first name/initial and the source.
6. **Photos.** Confirm whether `technician-portrait*.jpg` are real Peak photos. (`vehicle-cleaning.webp` was confirmed not yours and was removed on 2026-12-20.) More real job photos (non-graphic, no identifying details) would strengthen the service pages.
7. **Analytics.** No analytics is installed. The site already emits `phone_click` and `lead_submit_success` events. Send a GA4 Measurement ID (or GTM container ID) and I'll install it and update the privacy policy.
8. **24/7 availability.** The site says the phone is answered 24/7. Confirm that's accurate.
9. ~~**Vehicle interior deep cleaning.**~~ Answered: published 2026-12-19. It's built and staged. Confirm you're ready to sell it as a scheduled service (and any pricing notes), and I'll publish it.
10. **Privacy policy.** Have it reviewed if you want legal certainty. It describes the current setup (Vercel hosting, Gmail delivery, SMS gateway, no analytics).
11. **Print materials.** `vendor-packet.pdf` and `assets/print/*.pdf` weren't edited. Check them for the old "certified/licensed/bondable" wording.
12. **Insurance certificate / "certificates of destruction".** Partner pages say a certificate of insurance and W-9 are available on request, and the insurance blog post mentions certificates of destruction. Confirm both are true.

## Accounts only you can access
- **Vercel:** confirm `GMAIL_USER` and `GMAIL_APP_PASSWORD` are set on the website project, and that `www.peakbioclean.com` redirects permanently (308) to `peakbioclean.com`.
- **Search Console:** resubmit the sitemap after release and watch Coverage/Pages for 2–4 weeks. Titles changed on about 187 pages (mostly dropping "24/7" from the suffix), so some short-term ranking movement is normal.
- **Google Business Profile:** keep the name exactly "Peak Bio Clean" (don't add keywords). Use the category "Biohazard waste disposal service" or similar, set service areas to the three counties, and post real job photos.
- **Citations:** make sure the name, phone, and website match exactly on Yelp, Bing Places, Apple Business Connect, BBB, and Facebook.
- **Reviews:** ask satisfied clients for reviews through your Google review link. Never offer incentives or write reviews yourself.

Not done, intentionally: renaming any listing, creating listings, buying links, or soliciting reviews.

## SEO implementation brief (December 20, 2026): status
Private Search Console figures stay out of this repository on purpose.

Done in source (on `claude/gracious-noether-scw1wo`, waiting for the next production build):
- The 11 local-intent sections and the homepage title merged to `main` in 8e14402 were direct HTML edits. They now live in `scripts/local-intent-sections.js` and the homepage title in the generator, so rebuilding the site keeps them. Output was compared with `main`: identical apart from asset version hashes.
- Added honest FAQs from the brief's question list where pages had a gap: blood cleanup timeline, when crime scene cleanup can start, what happens at a hoarding assessment, how to arrange rodent cleanup, what hot-water extraction can clean, and vehicle biohazard cleanup vs. interior deep cleaning.
- Branded `404.html` (noindex, no canonical) so retired statewide county URLs return a real 404 that points visitors to South Florida services, instead of redirecting everything to the homepage.
- Blog: every post has an owner byline, a quick answer, FAQs, and a South Florida section. There are 10 new posts.

Not done, and why:
- Production deploy: Vercel build rate limit. The public HTML must be checked after the next successful build before calling anything live.
- Redirect checks (http to https, www to apex, deep paths): peakbioclean.com isn't reachable from the build sandbox. Check in a browser or with `curl -I` after deploy.
- Rollback PR #3 was left unmerged on purpose.
- Lighthouse/PageSpeed field metrics: not measured here; no numbers are claimed.
- Listings, reviews, outreach, and Search Console actions need the owner's accounts.
- Pages for Sarasota, Collier, Lee, and other out-of-area queries: intentionally not targeted.
