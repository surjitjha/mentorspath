# SEO Audit — MentorsPath

**Audit Date:** 2026-12-06  
**Target Domain:** `https://mentorspath.studymats.com`  
**Primary Market:** Rohini, Delhi, India (Home Tuition & Tutors)

---

## 1. Current Condition

- `src/app/layout.jsx` defines global `metadata` targeting *"IGNOU Solved Assignments, Notes & CBSE Maths Tuition"* with no `metadataBase`, Open Graph, or Twitter defaults.
- `src/app/robots.js` and `src/app/sitemap.js` exist and dynamically serve `/robots.txt` and `/sitemap.xml`.
- `src/app/blog/[slug]/page.jsx` includes dynamic `generateMetadata`, canonical URLs, Open Graph, Twitter cards, breadcrumbs, and `Article` JSON-LD.
- `src/app/tutor/page.jsx`, `src/app/products/page.jsx`, and `src/app/page.jsx` rely on inherited root metadata with no page-specific `title`/`description`/canonical tags.

## 2. Identified Problems

| # | SEO Issue | Severity | Location | Details |
|---|---|---|---|---|
| SEO1 | **Wrong Canonical / Sitemap Domain** | **Critical** | `robots.js`, `sitemap.js`, `blog/[slug]/page.jsx` | Hardcoded fallback `https://mentorspath.com` instead of `https://mentorspath.studymats.com`. |
| SEO2 | **Broken Duplicate Product URLs in Sitemap** | **Critical** | `src/app/sitemap.js` | Lines 35–42 map every active product to the identical URL `SITE_URL + "/products"`, polluting `sitemap.xml` with duplicate URLs. |
| SEO3 | **Zero Rohini Local SEO & Subject Landing Pages** | **Critical** | `src/app/` | No pages exist for `/home-tuition-in-rohini`, `/home-tutors-in-rohini`, `/find-tutors`, `/find-tutors/[subject]`, `/locations/rohini/sector-*`, `/become-a-tutor`, or `/post-tuition-requirement`. |
| SEO4 | **Private / Auth Routes Not Disallowed or Noindexed** | **High** | `robots.js`, `dashboard`, `student/*`, `teacher/*`, `credits`, `notifications`, `checkout/success`, `login`, `signup` | `robots.js` only disallows `/admin` and `/api/`. Private/transactional routes lack `robots: { index: false, follow: false }` metadata. |
| SEO5 | **Missing `metadataBase` and Per-Page Metadata** | **High** | `layout.jsx`, `products/page.jsx`, `tutor/page.jsx`, `login/page.jsx`, `signup/page.jsx` | Missing `metadataBase` prevents clean relative canonical/OG URL resolution; several pages share identical root title & description. |
| SEO6 | **Incorrect Heading Hierarchy on Pages** | **Medium** | `about/page.jsx`, `blog/page.jsx`, `blog/[slug]/page.jsx`, `products/page.jsx`, `tutor/page.jsx`, `privacy/page.jsx`, `terms/page.jsx`, `refund-policy/page.jsx` | Pages jump straight to `<h2>` with **no `<h1>` tag** on the page! |
| SEO7 | **Unverified Claims & Risk of Fake Schema** | **High** | `page.jsx`, `tutor/page.jsx`, `about/page.jsx` | Page copy includes `"4.9★"`, `"500+ Students"`, `"Your Name Here"`. Must NOT be put into `AggregateRating` or `Service` structured data. |
| SEO8 | **No LocalBusiness / Service / WebSite / BreadcrumbList Schema** | **Medium** | Public pages | Only `Article` JSON-LD exists on `/blog/[slug]`. |

## 3. Business Impact

- Google cannot rank `mentorspath.studymats.com` for *"Home Tuition in Rohini"*, *"Home Tutor in Rohini Sector 7/15/16/24/25/31"*, or *"Maths Home Tuition in Rohini"* because neither the content nor the URL architecture exists.
- Wrong domain in `sitemap.xml` and `robots.txt` misdirects crawlers if `NEXT_PUBLIC_SITE_URL` is misconfigured.
- Missing `<h1>` tags weaken semantic topical signals on key landing pages.

## 4. Technical Impact

- Next.js 14 App Router Metadata API (`generateMetadata`, `sitemap.js`, `robots.js`) is already in place, making structured SEO fixes clean without extra libraries.

## 5. Recommended Solution & Implementation Priority

1. **Immediate (Stage 4 & 8):** Fix `robots.js` (disallow `/admin`, `/api/`, `/dashboard`, `/student`, `/teacher`, `/credits`, `/notifications`, `/checkout`) and `sitemap.js` (remove duplicate `/products` entries, set `https://mentorspath.studymats.com` default).
2. **High:** Add `metadataBase` in `layout.jsx`, `noindex` on all private/transactional routes, and unique `<h1>` + `title` + `description` + `canonical` on every public page.
3. **High:** Build rich, non-thin Rohini local SEO pages (`/home-tuition-in-rohini`, `/find-tutors`, `/find-tutors/[subject]`, `/locations/rohini`, `/locations/rohini/[sector]`, `/become-a-tutor`, `/post-tuition-requirement`) with accurate `WebSite`, `Organization`, `Service`, and `BreadcrumbList` JSON-LD (zero fake ratings/addresses).
