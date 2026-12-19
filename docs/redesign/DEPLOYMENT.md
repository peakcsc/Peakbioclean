# Deployment and rollback

## How the site deploys
Vercel auto-deploys from GitHub (`peakcsc/Peakbioclean`). Pushing to `main` updates production at peakbioclean.com. Pushing any other branch creates a Vercel preview deployment. Pages are pre-generated static HTML committed to the repo; there is no build step on Vercel.

## This release
1. Work is committed on branch `claude/gracious-noether-scw1wo` (a preview deployment).
2. Check the preview URL in the Vercel dashboard: homepage, a service page, a city page, the contact form (see step 4), and the mobile menu.
3. To release to production, after owner approval:
   ```
   git checkout main && git merge --ff-only claude/gracious-noether-scw1wo && git push origin main
   ```
   (Or merge a pull request from the branch.) Do not force-push.
4. After release, send one test request from https://peakbioclean.com/contact/ with your own name and the note "TEST". Confirm both the email and the text arrive. If the form shows an error, check that the Vercel project still has `GMAIL_USER` and `GMAIL_APP_PASSWORD` set.
5. Resubmit `https://peakbioclean.com/sitemap.xml` in Google Search Console and spot-check a few URLs with URL Inspection.

## Rollback
The pre-redesign state is commit `8d7d055`.
- **Fastest:** in the Vercel dashboard → Deployments, open the last production deployment before this release and choose "Instant Rollback" (or "Promote to Production").
- **In git (no force-push):** `git revert --no-edit <redesign-commit-sha>..HEAD` on `main`, then push. The commits are listed with `git log 8d7d055..HEAD`.

## Regenerating pages after content edits
```
node scripts/generate-pages.js
node scripts/seo-inventory.js docs/redesign/seo-inventory-after --issues
```
Commit the regenerated HTML, `sitemap.xml`, and `scripts/lastmod.json` together. To publish the staged vehicle interior page, set `VEHICLE_INTERIOR_LIVE = true` in `scripts/generate-pages.js` and regenerate.
