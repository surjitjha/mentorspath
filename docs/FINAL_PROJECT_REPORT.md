# Final Project Report — MentorsPath Home Tuition Marketplace

**Domain Target:** `https://mentorspath.studymats.com`  
**Primary Market:** Rohini, Delhi, India  
**Date:** 2026-12-06

---

## 1. What Was Present Initially
- A Next.js `14.2.15` / Prisma `5.19.1` / PostgreSQL / Supabase / Razorpay codebase originally built as an IGNOU Solved Assignments PDF Store + 1-on-1 CBSE Maths demo page, with a partially implemented Tutor–Student Marketplace backend (`Profile`, `TeacherProfile`, `Requirement`, `Interest`, `CreditWallet`, `ContactUnlock`, `Notification`).

## 2. What Was Wrong
1. **Broken Admin Verification Loop:** Teachers could submit profiles (`status: "submitted"`), and discovery required `status: "approved"`, but `/admin/dashboard` had no UI or API to approve, reject, verify, or suspend teachers.
2. **Misaligned Public Pages & Fabricated Copy:** Homepage, `/tutor`, and `/about` pitched IGNOU PDFs and contained `"Your Name Here"`, `500+ / 50+ / 4.9★`, `200+ Students`, and hardcoded testimonials.
3. **Broken SEO Setup:** `robots.js` and `sitemap.js` defaulted to `mentorspath.com`, `sitemap.js` emitted duplicate `/products` URLs, private dashboards lacked `noindex`, pages lacked `<h1>` tags, and no Rohini local SEO pages existed.
4. **Security & UX Gaps:** Blog Markdown HTML lacked sanitization (`dangerouslySetInnerHTML`), CSP was `Report-Only`, `/api/admin/products` lacked PDF size/magic-byte validation, `/api/verify` skipped Razorpay `payments.fetch`, `.field input` stretched checkboxes/radios to 100% width, `--ink-faint` failed WCAG AA contrast, teachers couldn't edit approved profiles, and Forgot Password was missing.

## 3. What Was Improved & Developed
- **Database & Security Foundation:** Extended `prisma/schema.prisma` additively (`Lead` CRM fields + attribution, `LeadAssignment`, `LeadActivity`, `Location`, `TeacherVerification`, `SavedOpportunity`, `AuditLog`, `PlatformSetting`, plus `TeacherProfile` verification/visibility/locations/certificates). Added `prisma/seed-locations.js` and `prisma/supabase-rls.sql`.
- **Auth & Privacy:** Implemented `/forgot-password`, `/reset-password`, `/api/auth/forgot-password`, `/api/auth/change-password`, `/api/auth/me`, signup mobile + Student/Parent/Teacher account type + T&C consent, `rateLimitAsync` (Upstash-ready + in-memory fallback), `sanitizeHtml`, and enforced `Content-Security-Policy`.
- **Public Website & Rohini Local SEO:** Rebuilt `/` with hero search (`HeroSearchBox`), How It Works, Categories, Rohini Sectors, Why MentorsPath, FAQs, and CTAs (zero fabricated stats/testimonials). Created `/find-tutors`, `/find-tutors/[subject]` (6 subjects), `/home-tuition-in-rohini`, `/home-tutors-in-rohini`, `/locations/rohini`, `/locations/rohini/[sector]` (6 sectors), `/post-tuition-requirement`, `/become-a-tutor`, `/how-it-works`, `/contact`, `/faq`, `/disclaimer`, and updated legal pages.
- **Student/Parent & Teacher Dashboards:** Added KPIs, profile completion bar, photo & private certificate uploads (`/api/teacher/upload`), visibility toggle, edit-after-approval, saved opportunities (`/api/teacher/saved`), admin-assigned lead responses (`/api/teacher/leads/[id]`), and requirement editing (`PUT /api/requirements/[id]`).
- **Admin Operations Control Center (`/admin/dashboard`):** Built full tabbed control center with Leads CRM (status pipeline, notes, duplicate flags, tutor assignment), Teacher Verification & Management (approve/verify/reject/suspend + signed doc viewer), User Management, Subject/Blog/Store Management, and `AuditLog`.

## 4. Verification Status (Observed)
- **Prisma Schema Validation (`npx prisma validate` & `npx prisma generate`):** Passed (`Prisma schema ... is valid`, client generated).
- **Unit & Security Logic Tests (`node --test tests/unit/*.test.mjs`):** 10/10 tests passed after final edit.
- **Production Build (`npm run build`):** Passed cleanly (`78/78` static/dynamic routes compiled and generated; First Load JS shared `87.2 kB`).

## 5. What Remains / Requires External Environment Action (Not Yet Deployed)
- **Database Push & Seed on Live Supabase:** Run `npm run db:push`, execute `prisma/supabase-rls.sql` in Supabase SQL Editor, create storage buckets (`pdfs`, `teacher-docs`, `teacher-avatars`), and run `node prisma/seed-subjects.js` + `npm run db:seed:locations` + `node prisma/seed-credit-packages.js`.
- **Playwright E2E Execution:** `playwright.config.mjs` and `tests/e2e/smoke.spec.mjs` are authored, but `@playwright/test` is not installed yet in `node_modules` and requires a live database/server to execute.
- **Vercel Production Deployment & DNS:** Follow `docs/VERCEL_DEPLOYMENT.md` to deploy to Vercel, configure production env vars, point `mentorspath.studymats.com` DNS CNAME, and run post-deployment smoke checks before marking live deployment complete.

## 6. Remaining Risks
- **In-Memory Rate Limiter Fallback:** Until `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set in Vercel, rate limiting falls back to per-lambda memory.
- **Email/SMS Delivery:** Auth emails depend on Supabase Auth SMTP configuration; mobile OTP is not yet wired to an external SMS provider.
