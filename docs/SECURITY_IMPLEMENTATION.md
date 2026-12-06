# Security Implementation — MentorsPath

**Target Domain:** `https://mentorspath.studymats.com`  
**Auth & DB:** Supabase Auth + PostgreSQL (Prisma)

---

## 1. Threat Mitigations Implemented

| Threat | Mitigation Implemented | Files |
|---|---|---|
| **XSS (Stored / Reflected)** | Allowlist HTML sanitizer (`sanitizeHtml`) strips `<script>`, `<iframe>`, `on*` handlers, and `javascript:` URLs on rendered Markdown | `src/lib/sanitize.js`, `src/app/blog/[slug]/page.jsx` |
| **Clickjacking / MIME Sniffing / Weak Transport** | Enforced `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy` | `next.config.mjs` |
| **Broken Access Control / Role Escalation** | Public signup restricts roles to `student`/`parent`/`teacher` (`admin` blocked); middleware validates via `supabase.auth.getUser()`; admin mutations require `getAdminActor()` (`mp_admin_session` or DB `role === "admin"`) | `src/middleware.js`, `src/lib/guards.js`, `src/app/api/auth/signup/route.js` |
| **IDOR & Sensitive Contact Exposure** | Discovery queries omit `phone`, `email`, and `landmark`. `/api/interests/[id]/contact` requires mutual `accepted` status + `ContactUnlock` record + `Cache-Control: no-store`. Admin lead/teacher endpoints check party/admin identity | `src/lib/discovery.js`, `src/app/api/interests/[id]/contact/route.js`, `src/lib/contact-filter.js` |
| **Supabase Anon Key PostgREST Exposure** | Documented & scripted `ENABLE ROW LEVEL SECURITY` across all `public` tables | `prisma/supabase-rls.sql` |
| **Malicious File Uploads** | Magic-byte inspection (`%PDF-`, PNG, JPEG, WEBP) + strict file size caps (2 MB avatars, 5 MB teacher certs, 20 MB product PDFs) + private buckets (`teacher-docs`, `pdfs`) accessed only via short-lived signed URLs | `src/app/api/teacher/upload/route.js`, `src/app/api/admin/products/route.js`, `src/app/api/admin/teachers/[id]/route.js` |
| **Brute Force & Spam** | Rate limiting (`rateLimitAsync` supporting Upstash Redis REST + in-memory fallback) + 10-minute duplicate lead suppression + 14-day repeat phone flagging | `src/lib/ratelimit.js`, `src/app/api/leads/route.js`, `src/app/api/admin/login/route.js` |
| **Payment Tampering** | Store `/api/verify` and Credit `/api/credits/verify` validate HMAC-SHA256 signatures AND fetch payment capture/amount/currency directly from Razorpay API | `src/app/api/verify/route.js`, `src/app/api/credits/verify/route.js`, `src/app/api/webhook/route.js` |
| **Admin Accountability** | All admin mutations (teacher verify/reject/suspend, user suspend, lead assign/update, subject, post, product) write to `AuditLog` | `src/lib/audit.js`, `prisma/schema.prisma` |

---

## 2. Production Security Checklist Before Go-Live

1. Run `prisma/supabase-rls.sql` in the Supabase SQL Editor after pushing the schema.
2. Create Supabase Storage buckets `pdfs` (private), `teacher-docs` (private), and `teacher-avatars` (public-read or signed).
3. Configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel for distributed rate limiting.
4. Use a unique `JWT_SECRET` (32+ random bytes) and strong `ADMIN_PASSWORD` (12+ chars) in Vercel Environment Variables.
