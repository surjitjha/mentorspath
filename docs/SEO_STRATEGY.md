# SEO Strategy — MentorsPath (`https://mentorspath.studymats.com`)

**Primary Market:** Rohini, Delhi, India  
**Goal:** Capture high-intent local home tuition searches while maintaining strict technical SEO hygiene and zero thin/duplicate content.

---

## 1. Keyword & URL Architecture

| Target Keyword Cluster | Canonical Route | Rendering | Schema.org |
|---|---|---|---|
| Home Tuition / Tutors in Rohini | `/` | SSG | `Organization`, `WebSite`, `FAQPage` |
| Home Tuition in Rohini | `/home-tuition-in-rohini` | SSG | `Service`, `BreadcrumbList`, `FAQPage` |
| Home Tutors in Rohini | `/home-tutors-in-rohini` | ISR (`300s`) | `BreadcrumbList` |
| Find Tutors (Dynamic Filter) | `/find-tutors` | SSR (`noindex` when filtered) | `BreadcrumbList` |
| Subject Tutors (Maths, Science, Accountancy, English, Physics, Chemistry) | `/find-tutors/[subject]` | ISR (`300s`) | `Service`, `BreadcrumbList` |
| Rohini Locations Hub | `/locations/rohini` | SSG | `BreadcrumbList` |
| Rohini Sector Pages (`sector-7`, `15`, `16`, `24`, `25`, `31`) | `/locations/rohini/[sector]` | ISR (`300s`) | `Service`, `BreadcrumbList` |
| Post Tuition Requirement | `/post-tuition-requirement` | SSG | `BreadcrumbList` |
| Become a Tutor | `/become-a-tutor` | SSG | `BreadcrumbList` |
| Study Blog | `/blog`, `/blog/[slug]` | ISR (`300s`) | `Article`, `BreadcrumbList` |

---

## 2. Technical SEO Controls Implemented

1. **Canonical & `metadataBase`:** Configured in `src/app/layout.jsx` and `src/lib/seo.js` defaulting to `https://mentorspath.studymats.com`.
2. **XML Sitemap (`src/app/sitemap.js`):** Serves all public landing pages, subject pages, Rohini sector pages, and published blog posts. Duplicate product entries removed.
3. **`robots.txt` (`src/app/robots.js`):** Disallows `/admin`, `/api/`, `/dashboard`, `/student`, `/teacher`, `/credits`, `/notifications`, `/checkout`, `/login`, `/signup`, `/forgot-password`, and `/reset-password`.
4. **Noindex Hygiene:** All private dashboards, auth pages, checkout confirmation, and parameterized `/find-tutors?...` search views emit `robots: { index: false, follow: false }`.
5. **Semantic Headings & Internal Linking:** Every public page has a single `<h1>`, structured `<h2>`/`<h3>` hierarchy, breadcrumbs, and cross-links between Rohini sectors and subjects.
6. **Honesty Policy:** Zero fake `AggregateRating` schema, zero fabricated business addresses, and zero thin auto-generated locality spam.
