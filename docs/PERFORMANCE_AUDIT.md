# Performance Audit — MentorsPath

**Audit Date:** 2026-12-06  
**Scope:** Core Web Vitals, Rendering Strategy, Font/Script Loading, Bundle Size, Database Queries, Caching, and Scalability.

---

## 1. Current Condition

- Public pages (`page.jsx`, `products/page.jsx`, `blog/page.jsx`, `blog/[slug]/page.jsx`) all export `export const dynamic = "force-dynamic"`, forcing SSR + DB queries on every single request.
- Google Fonts (`Fraunces`, `Inter`, `IBM Plex Mono`) are loaded via external `<link rel="stylesheet">` in `src/app/layout.jsx`.
- `globals.css` uses `background-image: repeating-linear-gradient(...)` with `background-attachment: local` and `.glow` elements with `filter: blur(60px)` on the homepage.
- Razorpay `<Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />` is mounted inside each `BuyButton` and `BuyCreditsButton` instance (multiple buttons on `/products` and `/credits`).

## 2. Identified Problems

| # | Performance Issue | Severity | Location | Details |
|---|---|---|---|---|
| P1 | **All Public Pages Forced Dynamic (`force-dynamic`)** | **High** | `page.jsx`, `products/page.jsx`, `blog/page.jsx`, `blog/[slug]/page.jsx` | Every visit hits PostgreSQL directly with no ISR/edge caching (`revalidate`), hurting TTFB and DB connection usage under traffic spikes. |
| P2 | **External Render-Blocking Google Fonts `<link>`** | **Medium** | `src/app/layout.jsx` | External stylesheet fetch to `fonts.googleapis.com` increases FCP/LCP latency and font-swap CLS compared to `next/font/google` self-hosting. |
| P3 | **Duplicate Razorpay `<Script>` Mounts** | **Medium** | `BuyButton.jsx`, `BuyCreditsButton.jsx` | Each product card / credit package renders its own Next.js `<Script>` tag for `checkout.razorpay.com`. |
| P4 | **Full-Page `window.location.reload()` Mutations** | **Medium** | `ConnectionsView.jsx`, `InterestActions.jsx`, `RequirementForm.jsx`, `RequirementList.jsx`, `StudentPhoneCard.jsx`, `MarkReadButton.jsx` | Discards client state and triggers full document + CSS + font re-evaluation instead of `router.refresh()`. |
| P5 | **Uncapped / Unpaginated Discovery & Admin Queries** | **Medium** | `discovery.js`, `admin/dashboard/page.jsx`, `connections.js` | `admin/dashboard` fetches ALL `Product` and ALL `Post` rows (`findMany()` with no `take`); `discovery.js` caps at 30 with no pagination (`page`/`cursor`); `connections.js` caps at 100. |
| P6 | **Missing Database Indexes for Marketplace Filters** | **Medium** | `prisma/schema.prisma` | `TeacherProfile` lacks indexes on `(status, city)` / `(status, mode)`; `Requirement` lacks indexes on `(status, city)` and `ownerId`; `Lead` lacks index on `(phone, createdAt)` used in duplicate checks. |
| P7 | **No `next/image` Optimization Setup** | **Low** | `next.config.mjs` | When teacher profile photographs (`photoUrl`) are added, `next/image` + Supabase Storage remote pattern configuration will be needed to avoid unoptimized large images and CLS. |
| P8 | **Homepage AdSense Script Impact** | **Low** | `src/app/layout.jsx` | Loads AdSense globally on all routes if `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is set, including auth/dashboard/checkout pages where ads shouldn't run and hurt Core Web Vitals. |

## 3. Business Impact

- Slow TTFB on public SEO pages (`/`, `/home-tuition-in-rohini`, `/find-tutors`, `/blog`) directly impacts Google Core Web Vitals rankings and mobile bounce rates in India (often on 4G/mid-range Android devices).
- `force-dynamic` on SEO landing pages wastes Supabase Postgres pooler connections during crawls or ad campaigns.

## 4. Technical Impact

- Converting static/semi-static SEO pages (locality guides, subject landing pages, blog posts, homepage) to SSG / ISR (`revalidate`) dramatically improves TTFB and reduces database load.

## 5. Recommended Solution & Implementation Priority

1. **High (Stage 4 & 8):** Switch `layout.jsx` fonts to `next/font/google` (`Fraunces`, `Inter`, `IBM_Plex_Mono`), remove `force-dynamic` from static/ISR-friendly public pages, and scope any AdSense/Analytics scripts appropriately.
2. **High (Stage 3 & 8):** Add missing Prisma indexes (`Lead(phone, createdAt)`, `TeacherProfile(status, city)`, `Requirement(status, city)`, `Requirement(ownerId)`), and implement server-side pagination on tutor/requirement discovery and admin tables.
3. **Medium:** Replace `window.location.reload()` with `useRouter().refresh()`, deduplicate Razorpay script loading, and configure `next/image` for tutor photos.
