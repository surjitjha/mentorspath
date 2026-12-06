# Project File Inventory — MentorsPath

**Audited Directory:** `D:\Antigravity Projects\mentorspath-main`  
**Audit Date:** 2026-12-06  
**Note:** Excludes generated `.next/` and installed `node_modules/` directories. `.env` was not read to protect credentials.

| File/Directory | Purpose | Current Status | Issues | Recommended Action |
|---|---|---|---|---|
| `package.json` | Project manifest, scripts, dependencies | Working | `zod` is `^4.6.5` (v4); no `lint` or `test` scripts; no Playwright or test runner | Verify `zod` v4 compatibility; add `lint` and Playwright/unit test scripts |
| `package-lock.json` | Dependency lockfile | Present | Not audited line-by-line | Keep synced with `package.json` |
| `next.config.mjs` | Next.js config & security headers | Working | CSP is `Content-Security-Policy-Report-Only`; lacks `images.remotePatterns` for future tutor avatars | Enforce CSP after verifying violations; configure `images` when adding user photos |
| `jsconfig.json` | Path alias `@/*` -> `src/*` | Working | None | Retain as-is (or migrate to TypeScript if desired, not required) |
| `.env.example` | Environment variable template | Incomplete | Missing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` required by `middleware.js` and `supabase-server.js` | Update template with all required public/server env vars |
| `.gitignore` | Git ignore rules | Working | Ignores `.env`, `.next`, `prisma/dev.db`, `storage/pdfs/*` | Retain; ensure `docs/` is tracked |
| `README.md` | Setup and deployment guide | Outdated | Still describes SQLite + local disk `storage/pdfs`; does not document the Marketplace, Supabase Auth, or `mentorspath.studymats.com` | Rewrite in Phase 12 with accurate PostgreSQL, Supabase, testing, and Vercel instructions |
| `public/ads.txt` | Google AdSense publisher verification | Placeholder | Contains dummy `pub-0000000000000000` | Replace with real publisher ID if AdSense is kept, or remove if discontinued |
| `storage/pdfs/.gitkeep` | Legacy local PDF storage dir | Legacy | No longer written by `api/admin/products` (uses Supabase Storage), still referenced by `prisma/seed.js` | Clean up after confirming Supabase Storage migration |
| `prisma/schema.prisma` | PostgreSQL schema (Store + Blog + Marketplace) | Working | Missing Rohini locality/board/tuition-type/attribution fields, `AuditLog`, `Review`, `Lead` workflow links, and DB-level RLS documentation | Extend via migration-safe schema updates in Stage 3 |
| `prisma/seed.js` | Seeds 4 sample IGNOU products | Legacy/Dev | Writes placeholder `.txt`-content `.pdf` files to local `storage/pdfs` instead of Supabase Storage | Update or separate demo store seeding |
| `prisma/seed-subjects.js` | Seeds 37 subjects + 13 languages | Working | Good idempotent upsert; archives legacy slugs | Keep and run in setup |
| `prisma/seed-credit-packages.js` | Seeds `PARENT_5`, `PARENT_10`, `TEACHER_5` packages | Working | None | Keep if credit system is retained |
| `prisma/seed-blog.js` | Seeds 2 sample blog posts | Working | IGNOU + CBSE Maths content; no Rohini local tuition articles yet | Add local Rohini SEO content later |
| `prisma/export-data.js` | Exports products, posts, leads to JSON | Utility | Legacy migration helper | Keep as utility |
| `prisma/import-data.js` | Imports products and posts from JSON | Utility | Legacy migration helper | Keep as utility |
| `src/middleware.js` | Protects `/dashboard`, `/student`, `/teacher` via Supabase Auth | Working | Does not protect `/credits` or `/notifications` at middleware level (though pages check `requireUser()`); fails if Supabase env vars are missing | Add `/credits` & `/notifications` or keep consistent; guard missing env vars gracefully |
| `src/app/layout.jsx` | Root layout, metadata, Google Fonts, AdSense script | Needs Refactor | Uses IGNOU-focused metadata; loads Google Fonts via `<link>` instead of `next/font`; no `metadataBase` | Update to `next/font`, add `metadataBase` (`https://mentorspath.studymats.com`), Rohini Home Tuition positioning |
| `src/app/globals.css` | Global styles, theme variables, responsive layout | Needs Refactor | `--ink-faint` fails WCAG contrast; `.field input { width: 100% }` affects radios/checkboxes; `.bn-circle`/`.bn-label`/`.bn-item.raised` unstyled; no table scroll wrapper | Refactor into a structured design system (`DESIGN_SYSTEM.md`) |
| `src/app/page.jsx` | Homepage | Needs Refactor | Focused on IGNOU PDFs; contains `"Your Name Here"`, fake stats (`500+`, `50+`, `4.9★`), and hardcoded testimonials | Rebuild for Rohini Home Tuition Marketplace conversion funnel; remove all fabricated claims |
| `src/app/tutor/page.jsx` | 1-on-1 CBSE Maths demo page | Needs Refactor | Contains `"Your Name Here"` and `200+ Students / 4.9★`; overlaps with marketplace tutor discovery | Refactor or integrate into "Book a Demo / Request a Tutor" flow without fake stats |
| `src/app/products/page.jsx` | IGNOU PDF products catalog | Working | Unrelated to home tuition marketplace; `searchParams.cat` unvalidated | Clarify with user whether to keep as secondary section or archive |
| `src/app/checkout/success/page.jsx` | Razorpay order confirmation & PDF download | Working | No `noindex` metadata; passes `token` from query param without checking match with `orderId` | Add `robots: { index: false }`, validate token matches order |
| `src/app/blog/page.jsx` | Blog listing page | Working | Placeholder AdSense slot `3333333333`; IGNOU-oriented copy | Update copy and real AdSense slots or remove ads |
| `src/app/blog/[slug]/page.jsx` | Blog article detail + TOC + JSON-LD | Partially Working | Hardcoded `https://mentorspath.com`; `marked.parse()` injected via `dangerouslySetInnerHTML` without HTML sanitization; placeholder AdSense slots `1111111111`/`2222222222` | Use `NEXT_PUBLIC_SITE_URL`, sanitize HTML (`DOMPurify` / `sanitize-html`), fix JSON-LD URL |
| `src/app/about/page.jsx` | About & Contact page | Partially Working | Contains unverified `500+ / 50+ / 4.9★` stat strip and IGNOU-centric copy | Align with MentorsPath Rohini Home Tuition & remove unverified stats |
| `src/app/privacy/page.jsx` | Privacy Policy | Incomplete | Only covers PDF store & demo form; misses marketplace profiles, phone privacy, cookies, Supabase/credits | Rewrite for full marketplace privacy disclosures |
| `src/app/terms/page.jsx` | Terms & Conditions | Incomplete | Covers IGNOU PDFs & CBSE Maths only; misses marketplace teacher/parent terms | Rewrite for two-sided marketplace terms + add `/disclaimer` |
| `src/app/refund-policy/page.jsx` | Refund & Cancellation Policy | Incomplete | Does not cover Contact Credit purchases | Update if credit purchases remain |
| `src/app/robots.js` | Generates `/robots.txt` | Partially Working | Defaults to `mentorspath.com`; only disallows `/admin` and `/api/` (missing `/dashboard`, `/student`, `/teacher`, `/credits`, `/notifications`, `/checkout`) | Update domain to `mentorspath.studymats.com` and disallow private routes |
| `src/app/sitemap.js` | Generates `/sitemap.xml` | Broken / Buggy | Defaults to `mentorspath.com`; maps every active product to duplicate `/products` URL; omits future SEO pages | Fix duplicate URLs, update domain, add locality & subject landing pages |
| `src/app/login/page.jsx` | User login page | Working | No "Forgot Password" link or flow; no Header/Footer shell | Add Forgot Password flow and consistent layout |
| `src/app/signup/page.jsx` | User signup page (Student/Parent or Teacher) | Partially Working | Missing mobile number field at signup, T&C consent checkbox, and Forgot Password / resend confirmation | Enhance per PRD requirements |
| `src/app/dashboard/page.jsx` | Role redirect router | Partially Working | Redirects student/teacher; dead fallback text `"coming in the next step"` for other roles | Clean up fallback and handle `admin` role cleanly |
| `src/app/student/page.jsx` | Student/Parent dashboard & requirements | Working | Missing edit requirement UI, interested teachers overview, and attribution/Rohini sector UX | Expand per PRD Section 5.5 & 5.6 |
| `src/app/student/teachers/page.jsx` | Parent searches verified teachers | Working | Labels all approved teachers `✓ Verified` without document verification workflow; no Rohini sector presets/pagination | Add pagination, Rohini locality filters, true verification criteria |
| `src/app/student/connections/page.jsx` | Parent incoming/sent/mutual connections | Working | Reloads entire page on action | Improve UX; keep privacy intact |
| `src/app/teacher/page.jsx` | Teacher profile editor & status banner | Partially Working | Approved/submitted teachers cannot edit their profile (`TeacherProfileSummary` says `"Editing after submission will be available soon"`); no photo/certificate upload | Add edit-after-approval/resubmit flow, completion indicator, photo/cert upload |
| `src/app/teacher/requirements/page.jsx` | Approved teacher browses student requirements | Working | No pagination (`take: 30`); no saved opportunities; blocked until admin approves (and admin approval UI is missing!) | Add admin approval, pagination, saved leads |
| `src/app/teacher/connections/page.jsx` | Teacher incoming/sent/mutual connections | Working | Full page reload on action | Improve UX |
| `src/app/credits/page.jsx` | Credit wallet, packages, transaction history | Working | Missing `noindex` metadata; only accessible to logged-in users | Add `noindex` metadata |
| `src/app/notifications/page.jsx` | In-app notifications list | Working | Missing `noindex` metadata; basic layout | Add `noindex`, mark-individual-read option |
| `src/app/admin/page.jsx` | Admin password login page | Working | Separate from Supabase `Profile.role === "admin"` | Evaluate unifying or hardening admin auth |
| `src/app/admin/dashboard/page.jsx` | Admin dashboard | Critically Incomplete | Only shows Products, Blog Posts, Orders, Demo Leads. **Zero UI** for Teacher verification/approval, Student management, Marketplace Requirements/Leads, Subjects, or Audit Logs | Build full Admin Management modules |
| `src/app/admin/dashboard/edit-post/[id]/page.jsx` | Edit blog post page | Working | None | Keep |
| `src/app/auth/callback/route.js` | Supabase auth code exchange callback | Duplicate | Exact duplicate of `src/app/api/auth/callback/route.js` | Keep one canonical callback (`/auth/callback`) and remove duplicate |
| `src/app/api/auth/callback/route.js` | Duplicate Supabase auth callback | Duplicate | Unused if `emailRedirectTo` points to `/auth/callback` | Remove duplicate after verifying Supabase redirect URLs |
| `src/app/api/auth/signup/route.js` | Creates Supabase user + `Profile` | Working | Does not store `phone` or `accountType` (student vs parent) at signup | Extend cleanly with Zod validation |
| `src/app/api/auth/login/route.js` | Signs in user via Supabase + checks active `Profile` | Working | In-memory rate limit | Keep; upgrade rate limiting |
| `src/app/api/auth/logout/route.js` | Signs out Supabase session | Working | None | Keep |
| `src/app/api/admin/login/route.js` | Password login setting `mp_admin_session` cookie | Working | Uses `ADMIN_PASSWORD` env var; in-memory rate limit | Keep/harden |
| `src/app/api/admin/logout/route.js` | Clears `mp_admin_session` cookie | Working | None | Keep |
| `src/app/api/admin/products/route.js` | Admin GET/POST products + Supabase PDF upload | Working | Unused `fs`, `path`, `PDF_DIR` imports; no file size limit or PDF magic-byte validation | Clean unused imports; validate file size & PDF header |
| `src/app/api/admin/posts/route.js` | Admin CRUD for blog posts | Partially Working | Lacks Zod validation; `PUT` does not handle non-existent ID cleanly (returns 500) | Add Zod schema and proper 404 handling |
| `src/app/api/checkout/route.js` | Creates Razorpay order for PDF product | Working | None | Keep if store remains |
| `src/app/api/verify/route.js` | Verifies product payment signature | Partially Working | Unlike `credits/verify`, does NOT fetch payment status from Razorpay API to confirm capture & amount | Add `razorpay.payments.fetch` verification |
| `src/app/api/webhook/route.js` | Razorpay `payment.captured` webhook (store + credits) | Working | Credit purchase webhook path doesn't record `WebhookEvent` (though `fulfillPurchase` is idempotent via `updateMany`) | Keep; optionally log `WebhookEvent` for credit purchases too |
| `src/app/api/download/[token]/route.js` | Serves 60s Supabase signed PDF URL | Working | None | Keep if store remains |
| `src/app/api/leads/route.js` | Saves demo class `Lead` | Working | No attribution fields (UTM/landing page/referrer), no locality/subject, no admin notification | Extend for lead generation tracking |
| `src/app/api/student/profile/route.js` | Updates student/parent mobile number | Working | Only updates `phone`; cannot update `fullName` | Expand account settings |
| `src/app/api/teacher/profile/route.js` | Saves teacher profile draft + subjects + mediums | Partially Working | Blocks editing once status is `submitted` or `approved`; ignores `photoUrl`; `classes` etc. allowed empty in draft | Support safe editing & visibility controls |
| `src/app/api/teacher/submit/route.js` | Validates & submits teacher profile for review | Working | Sets `status: "submitted"`, which nothing in `/admin` can currently approve | Wire to Admin verification workflow |
| `src/app/api/requirements/route.js` | Creates student tuition requirement | Working | Max 5 active; blocks contact info; requires prior login + saved phone | Add edit/delete routes & Rohini fields |
| `src/app/api/requirements/[id]/route.js` | Updates requirement status (`open`/`paused`/`closed`) | Working | Cannot edit requirement details | Add edit capability |
| `src/app/api/interests/route.js` | Expresses or auto-accepts mutual interest | Working | Clean business logic | Keep |
| `src/app/api/interests/[id]/route.js` | Accept / Decline / Withdraw interest | Working | Clean authorization | Keep |
| `src/app/api/interests/[id]/unlock/route.js` | Deducts 1 credit to unlock contact | Working | Clean atomic transaction | Keep if credits model retained |
| `src/app/api/interests/[id]/contact/route.js` | Returns unlocked party's phone number | Working | Strict `no-store` header & double-check | Keep |
| `src/app/api/credits/checkout/route.js` | Creates Razorpay order for credit package | Working | None | Keep if credits model retained |
| `src/app/api/credits/verify/route.js` | Verifies & captures Razorpay payment + fulfills credits | Working | Strong signature + Razorpay API check + idempotency | Keep |
| `src/app/api/notifications/read/route.js` | Marks all user notifications read | Working | None | Keep |
| `src/app/api/subjects/search/route.js` | Searches approved subjects/languages | Working | None | Keep |
| `src/lib/auth.js` | Admin JWT & Download token sign/verify | Working | None | Keep |
| `src/lib/constants.js` | `CLASS_OPTIONS` and `MODES` | Working | Missing Rohini sectors, boards (CBSE/ICSE/IB/State), tuition types | Expand constants for Rohini & curricula |
| `src/lib/contact-filter.js` | Detects emails, URLs, Indian mobile numbers in text | Working | Basic regex (can be bypassed by spaced words like "nine eight..."); good baseline | Enhance if needed |
| `src/lib/connections.js` | Fetches & groups connections into 4 sections | Working | None | Keep |
| `src/lib/credits.js` | Wallet balance, `fulfillPurchase`, `unlockContact` | Working | Solid transactional logic | Keep |
| `src/lib/discovery.js` | `parseFilters`, `findTeachers`, `findRequirements` | Working | Hardcoded `take: 30` with no pagination; no locality-specific filter | Add pagination & locality filtering |
| `src/lib/format.js` | `formatPaise` helper | Working | None | Keep |
| `src/lib/guards.js` | `getCurrentUser`, `requireUser`, `requireRole`, `getApiUser` | Working | None | Keep |
| `src/lib/interest-access.js` | Verifies user is a party to an `Interest` | Working | None | Keep |
| `src/lib/interest-rules.js` | Pure state transition logic for interests | Working | None | Keep |
| `src/lib/notify.js` | DB notification helper | Working | None | Extend with email/admin alerts |
| `src/lib/prisma.js` | Prisma client singleton | Working | None | Keep |
| `src/lib/ratelimit.js` | In-memory IP/user rate limiter | Limited | In-memory `Map` resets on cold start & isn't shared across Vercel serverless instances | Plan Upstash/DB-backed rate limiting for production |
| `src/lib/razorpay.js` | Razorpay client factory | Working | None | Keep |
| `src/lib/razorpay-sig.js` | Constant-time Razorpay checkout signature check | Working | None | Keep |
| `src/lib/supabase.js` | Supabase service-role admin client | Working | Only for server usage | Keep |
| `src/lib/supabase-server.js` | Supabase SSR cookie-based client | Working | None | Keep |
| `src/components/Header.jsx` | Site header navigation | Incomplete | Static "Log in / Sign up" even when logged in; no mobile hamburger menu; links only to store/tutor/blog | Rebuild for logged-in state, mobile drawer, and marketplace links |
| `src/components/Footer.jsx` | Site footer | Incomplete | Missing `/privacy`, `/terms`, `/disclaimer`, `/how-it-works`, Rohini locality links; hardcoded personal WhatsApp | Rebuild footer structure |
| `src/components/BottomNav.jsx` | Mobile bottom navigation bar | Broken UI / Incomplete | Uses unstyled `.bn-item.raised`, `.bn-circle`, `.bn-label`; links only to store/tutor/blog | Fix CSS & align routes with marketplace |
| `src/components/AdUnit.jsx` | Google AdSense unit | Working | Depends on placeholder slots in blog pages | Keep or remove per business decision |
| `src/components/BuyButton.jsx` | Store purchase button | Poor UX | Uses `window.prompt()` for email capture | Replace with clean modal if store remains |
| `src/components/BuyCreditsButton.jsx` | Credit package checkout button | Working | None | Keep |
| `src/components/ConnectionsView.jsx` | Renders grouped connections & actions | Working | Uses `window.location.reload()` | Replace with `router.refresh()` |
| `src/components/DashNav.jsx` | Dashboard quick navigation pills | Working | None | Keep/expand |
| `src/components/DiscoveryFilters.jsx` | Filter form for teachers & requirements | Working | Missing locality field; uses `window.location.href` | Add locality filter & Next.js router navigation |
| `src/components/Faq.jsx` | Accordion FAQ component | Incomplete | Only 4 IGNOU/Maths store FAQs; not usable for Rohini home tuition FAQs | Parameterize FAQ items per page |
| `src/components/InterestActions.jsx` | Express/accept/decline/withdraw interest buttons | Working | Uses `window.location.reload()` | Improve with `router.refresh()` |
| `src/components/LogoutButton.jsx` | Logout button | Working | None | Keep |
| `src/components/MarkReadButton.jsx` | Mark notifications read button | Working | None | Keep |
| `src/components/ProductCard.jsx` | Store product card | Working | Hardcodes `"TEE 2026"` for `assignment` category | Keep/fix label if store remains |
| `src/components/RequirementCard.jsx` | Displays student requirement card | Working | None | Keep |
| `src/components/RequirementForm.jsx` | Creates student tuition requirement | Buggy CSS | Radio inputs inherit `.field input { width: 100% }` from `globals.css` | Fix radio/checkbox CSS; add Rohini sector/board fields |
| `src/components/RequirementList.jsx` | Lists student's own requirements | Working | No edit button | Add edit modal/page |
| `src/components/SiteScripts.jsx` | Scroll listener + IntersectionObserver for `.reveal` | Working | None | Keep |
| `src/components/StudentPhoneCard.jsx` | Masks & updates student phone | Working | Input outside `.field` lacks consistent styling | Style consistently |
| `src/components/SubjectMultiSelect.jsx` | Debounced subject/language autocomplete | Working | Dropdown keyboard navigation (arrow keys/Escape) missing | Add keyboard accessibility |
| `src/components/TeacherCard.jsx` | Displays teacher search result | Needs Review | Displays `✓ Verified` badge even though admin verification does not exist yet | Only display verified badge when genuinely admin-verified |
| `src/components/TeacherProfileForm.jsx` | Teacher profile draft & submit form | Buggy CSS | Checkboxes/radios inherit `.field input { width: 100% }`; no photo/cert upload; cannot edit after submit | Fix CSS & add full profile features |
| `src/components/TeacherProfileSummary.jsx` | Read-only summary for submitted/approved teachers | Incomplete | Blocks editing (`"Editing after submission will be available soon"`) | Enable editing |
| `src/components/TutorForm.jsx` | Public 1-on-1 Maths demo lead form | Incomplete | Hardcoded to Class 9–12 CBSE Maths; no locality, subject, or attribution capture | Evolve into general Tuition Requirement Lead Form |
| `src/components/UnlockContact.jsx` | 2-step credit unlock & phone reveal | Working | None | Keep |
| `src/components/admin/ProductForm.jsx` | Admin add product form | Working | None | Keep if store remains |
| `src/components/admin/PostForm.jsx` | Admin create blog post form | Working | None | Keep |
| `src/components/admin/EditPostForm.jsx` | Admin edit blog post form | Working | None | Keep |
| `src/components/admin/DeletePostButton.jsx` | Admin delete blog post button | Working | None | Keep |
| `src/components/admin/SignOutButton.jsx` | Admin logout button | Working | None | Keep |
