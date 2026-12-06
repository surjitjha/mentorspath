# Technical Audit — MentorsPath

**Audit Date:** 2026-12-06  
**Target Platform:** Vercel (`https://mentorspath.studymats.com`)

---

## 1. Current Condition

- **Framework & Runtime:** Next.js `14.2.15` (App Router, JavaScript/JSX — no TypeScript), React `18.3.1`.
- **Database & ORM:** PostgreSQL via Prisma `5.19.1` (`DATABASE_URL` pooled + `DIRECT_URL` direct).
- **Auth & Storage:** Supabase (`@supabase/ssr` `^0.12.7`, `@supabase/supabase-js` `^2.110.2`) for user auth and private PDF storage (`pdfs` bucket).
- **Payments:** Razorpay `2.9.4` + HMAC signature verification + webhook handling.
- **Validation & Content:** `zod` `^4.6.5`, `marked` `^18.0.5`, `jsonwebtoken` `9.0.2`.
- **Styling:** Single monolithic `src/app/globals.css` (555 lines) with CSS custom properties and inline style objects across components.

## 2. Identified Problems

| # | Problem | Severity | Details |
|---|---|---|---|
| T1 | **Broken Admin Approval Loop** | **Critical** | Teachers submit profiles via `/api/teacher/submit` (`status = "submitted"`), and discovery (`findTeachers`) requires `status = "approved"`, but there is no `/api/admin/teachers` endpoint or dashboard UI to approve/reject teachers. |
| T2 | **Missing Local Testing & CI Scripts** | **High** | `package.json` has no `lint`, `test`, or `typecheck` scripts, and no ESLint/Playwright setup exists. Regressions cannot be caught automatically. |
| T3 | **In-Memory Rate Limiter Not Serverless-Safe** | **High** | `src/lib/ratelimit.js` stores counters in a module-level `Map`. On Vercel serverless functions, cold starts and concurrent instances bypass rate limits. |
| T4 | **Duplicate Auth Callback Routes** | **Medium** | Both `src/app/auth/callback/route.js` and `src/app/api/auth/callback/route.js` exist with identical code. |
| T5 | **CSS Global Input Selector Collision** | **Medium** | `src/app/globals.css` sets `.field input { width: 100%; padding: 11px 14px; }`, which stretches `<input type="checkbox">` and `<input type="radio">` inside `TeacherProfileForm.jsx` and `RequirementForm.jsx`. Also `.bn-circle`, `.bn-label`, and `.bn-item.raised` in `BottomNav.jsx` have no CSS rules. |
| T6 | **Full Page Reloads Instead of Router Refresh** | **Medium** | `ConnectionsView.jsx`, `InterestActions.jsx`, `RequirementForm.jsx`, `RequirementList.jsx`, `StudentPhoneCard.jsx`, and `MarkReadButton.jsx` use `window.location.reload()`, causing jarring reloads and losing scroll position. |
| T7 | **Unverified `zod` v4 & `marked` v18 Dependency Risk** | **Medium** | `package.json` specifies `zod@^4.6.5` and `marked@^18.0.5`. API routes use standard `z.object`/`safeParse`, which should be runtime-verified under `next build` and tests. |
| T8 | **Outdated Docs & Incomplete `.env.example`** | **Medium** | `README.md` still references SQLite and local disk PDFs; `.env.example` omits `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. |
| T9 | **Unused Imports & Legacy Artifacts** | **Low** | `src/app/api/admin/products/route.js` imports unused `fs`, `path`, and defines unused `PDF_DIR`. `storage/pdfs/` and `prisma/seed.js` still target local disk. `TeacherProfile.languages` is marked legacy in `schema.prisma`. |
| T10 | **Missing Pagination on Discovery & Connections** | **Low** | `findTeachers` and `findRequirements` hardcode `take: 30` with no cursor/page parameter. |

## 3. Business Impact

- **T1** completely blocks onboarding of new home tutors onto the marketplace without manual SQL edits.
- **T3** exposes login, signup, and lead forms to distributed brute-force or spam in production on Vercel.
- **T5 & T6** degrade mobile form usability and perceived quality for teachers and parents.

## 4. Technical Impact

- Deployment to Vercel works structurally (Next.js App Router + Prisma + Supabase), provided `postinstall` (`prisma generate`) runs and `DATABASE_URL`/`DIRECT_URL` + Supabase env vars are configured.
- However, lack of automated tests, missing `lint`, and monolithic CSS increase regression risk as marketplace, SEO, and admin modules expand.

## 5. Recommended Solution & Implementation Priority

1. **Immediate (Stage 3 Foundation):** Clean up duplicate `/api/auth/callback`, complete `.env.example`, verify `next build` cleanly, establish ESLint + Vitest/Playwright test harness, and introduce a production-safe rate limiter abstraction (DB/Upstash-ready with safe fallback).
2. **High (Stage 3–7):** Build complete Admin verification, user management, and lead management APIs + UI; fix CSS architecture (`DESIGN_SYSTEM.md`) and replace `window.location.reload()` with `useRouter().refresh()`.
3. **Medium (Stage 8–11):** Add pagination to discovery, remove unused legacy imports, and update `README.md` + `docs/VERCEL_DEPLOYMENT.md`.
