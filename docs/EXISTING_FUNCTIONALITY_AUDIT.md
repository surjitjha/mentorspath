# Existing Functionality Audit — MentorsPath

**Audit Date:** 2026-12-06  
**Scope:** End-to-end review of all existing pages, API endpoints, database models, and UI components in `D:\Antigravity Projects\mentorspath-main`.

---

## Classification Summary

| Feature / Area | Routes / Files | Classification | Details |
|---|---|---|---|
| **User Signup & Email Confirmation** | `/signup`, `/api/auth/signup`, `/auth/callback` | **Partially Working** | Creates Supabase Auth user + `Profile` (`student` or `teacher`). Missing mobile number on signup, student vs parent distinction, T&C consent, and duplicate callback route exists (`/api/auth/callback` & `/auth/callback`). |
| **User Login & Logout** | `/login`, `/api/auth/login`, `/api/auth/logout` | **Working** | Validates credentials, checks `Profile.status === "active"`, sets SSR cookies, handles safe `next` redirect. **Missing:** Forgot Password / Password Reset flow. |
| **Route Protection & Role Guards** | `src/middleware.js`, `src/lib/guards.js`, `/dashboard` | **Working** | Uses `supabase.auth.getUser()` properly. `/dashboard` redirects `student` and `teacher`, though fallback copy is placeholder (`"coming in the next step"`). |
| **Teacher Profile Creation & Submission** | `/teacher`, `/api/teacher/profile`, `/api/teacher/submit` | **Partially Working** | Teachers can draft & submit profiles with subjects, rates, mediums, classes, mode, city, locality. **Issues:** CSS breaks checkboxes/radios (`width: 100%`), no photo/certificate upload, and once submitted/approved, editing is completely locked. |
| **Admin Teacher Verification** | `/admin/dashboard`, `src/app/api/admin/*` | **Broken / Missing** | Teachers set `status: "submitted"`, and discovery/interests strictly require `status: "approved"`, **but no admin UI or API exists** to view, approve, reject, or suspend teachers. |
| **Student/Parent Dashboard & Requirements** | `/student`, `/api/student/profile`, `/api/requirements`, `/api/requirements/[id]` | **Partially Working** | Students/parents can save mobile number, post up to 5 requirements, and pause/resume/close them. **Missing:** Editing a requirement, Rohini sector/board/tuition-type fields, and guest requirement submission. |
| **Teacher & Requirement Discovery** | `/student/teachers`, `/teacher/requirements`, `src/lib/discovery.js` | **Partially Working** | Filterable by class, subject, language, mode, city, and rate; strictly protects private phone/email. **Issues:** No locality filter, no pagination (`take: 30` cap), no public SEO tutor directory (`/find-tutors`). |
| **Two-Sided Interest & Mutual Matching** | `/api/interests`, `/api/interests/[id]`, `/student/connections`, `/teacher/connections` | **Working** | Clean state machine (`pending`, `accepted`, `declined`, `withdrawn`). Auto-accepts when both sides express interest. |
| **Credit Wallet & Contact Unlock** | `/credits`, `/api/credits/checkout`, `/api/credits/verify`, `/api/interests/[id]/unlock`, `/api/interests/[id]/contact` | **Working** | Atomic wallet updates, Razorpay signature + API capture check, webhook backup, 1-credit-per-unlock idempotency, strict private contact retrieval. |
| **In-App Notifications** | `/notifications`, `/api/notifications/read`, `src/lib/notify.js` | **Working** | Notifies on interest received, accepted, declined, contact unlocked, and credits added. No email/WhatsApp/admin notifications yet. |
| **Public Demo Lead Form** | `/tutor`, `/api/leads`, `TutorForm.jsx` | **Partially Working** | Saves `Lead` with 10-min duplicate phone protection. Hardcoded to Class 9–12 CBSE Maths; lacks Rohini locality, subject, board, UTM/referrer attribution, and admin lead management actions. |
| **Homepage & Brand Positioning** | `src/app/page.jsx`, `Header.jsx`, `Footer.jsx`, `BottomNav.jsx` | **Requires Refactoring** | Currently marketed as an IGNOU PDF store + 1-on-1 Maths tutor with `"Your Name Here"`, fake `500+ / 50+ / 4.9★` stats, and hardcoded testimonials. `BottomNav` has unstyled classes. |
| **IGNOU Products Store & Downloads** | `/products`, `/checkout/success`, `/api/checkout`, `/api/verify`, `/api/download/[token]` | **Working (Legacy Scope)** | Works with Razorpay + Supabase Storage signed URLs. `/api/verify` lacks Razorpay `payments.fetch` check (unlike `credits/verify`). Unrelated to Rohini Home Tuition primary directive. |
| **Blog System & AdSense** | `/blog`, `/blog/[slug]`, `/api/admin/posts`, `AdUnit.jsx` | **Partially Working** | Markdown posts render with TOC and JSON-LD. **Issues:** Unsanitized `marked.parse` HTML, hardcoded `mentorspath.com`, placeholder AdSense IDs (`pub-0000...`, slots `1111111111`–`3333333333`). |
| **Admin Dashboard** | `/admin`, `/admin/dashboard` | **Requires Refactoring** | Only manages Products, Blog Posts, Orders, and read-only Demo Leads. Missing Teacher approval, User management, Lead assignment/status/notes, Subject management, Content/SEO management, and Audit logs. |
| **Local SEO & Technical SEO** | `robots.js`, `sitemap.js`, `layout.jsx` | **Broken / Missing** | Wrong default domain (`mentorspath.com` vs `mentorspath.studymats.com`), duplicate `/products` URLs in sitemap, missing `noindex` on private dashboards, zero Rohini sector/subject landing pages. |
| **Automated Testing** | (none) | **Missing** | Zero unit, integration, or Playwright E2E tests exist in the repository. |
