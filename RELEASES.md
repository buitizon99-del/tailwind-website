# Tailwind Booking website: releases

**Staging:** https://staging.tailwindbooking.com (the `staging` branch; private, Vercel login required).
**Live:** https://tailwindbooking.com (the `main` branch).

Every change goes to `staging` first. Nothing reaches `main` (the live site) until the owner says to publish.
Every published version gets a backup branch named `release/YYYY-MM-DD-NN-short-title`, listed below.

## How to go back to an earlier version
- Fastest: Vercel → tailwind-website → Deployments → pick the deployment for that release → "Promote to Production" (Instant Rollback).
- Or reset `main` to the release branch and push; Vercel redeploys it.

## Published versions (newest first)
| Backup branch | What changed |
|---|---|
| release/2026-12-30-08-email-signature-logo | Email signature logo file at /email/signature-logo.png (file only, no page changes). **Live now.** |
| release/2026-12-28-07-free-templates | Free templates: waiver, pre-season fleet checklist, damage photo checklist |
| release/2026-12-28-06-why-switch-menu | Why Switch dropdown with comparison pages; marketing-driven definition sentence |
| release/2026-12-28-05-keyword-addresses-forms | Keyword page addresses with redirects; working calculators and forms |
| release/2026-12-28-04-seo-setup | SEO/AEO/GEO setup: titles, descriptions, schema, llms.txt, robots, sitemap, 404 |
| release/2026-12-28-03-contour-texture | Faint lake-contour texture behind plain dark sections |
| release/2026-12-28-02-founder-photo | Founder name and award photo; selfie headshot |
| release/2026-12-28-01-first-launch | First live launch on tailwindbooking.com |
