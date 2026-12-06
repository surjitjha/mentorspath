# Security Audit — MentorsPath

**Audit Date:** 2026-12-06  
**Scope:** Authentication, Authorization, API validation, Payment integrity, File uploads, XSS/CSRF/IDOR, Secrets, and Database access.

---

## 1. Current Condition

The codebase demonstrates strong security awareness in several core areas:
- `src/middleware.js` uses `supabase.auth.getUser()` (server-verified JWT) rather than trusting `getSession()`.
- `src/lib/auth.js` enforces fail-closed `JWT_SECRET` length (`>= 32` chars) and algorithm pinning (`HS256`).
- `src/app/api/admin/login/route.js` uses SHA-256 + `crypto.timingSafeEqual`, constant delay on failure, `httpOnly`, `sameSite: "strict"`, `secure` cookies, and rate limiting.
- `src/lib/discovery.js` and `src/lib/connections.js` strictly omit `phone` and `email` from public/un-unlocked queries; `/api/interests/[id]/contact` enforces mutual `accepted` status + `ContactUnlock` existence.
- `src/app/api/credits/verify/route.js` checks Razorpay signature AND fetches payment status via `razorpay.payments.fetch` before calling idempotent `fulfillPurchase`.

## 2. Identified Problems

| # | Vulnerability / Gap | Severity | Location | Details |
|---|---|---|---|---|
| S1 | **Stored XSS Risk via Unsanitized Markdown HTML** | **High** | `src/app/blog/[slug]/page.jsx` | `marked.parse(markdown)` output is passed straight to `dangerouslySetInnerHTML`. Currently only admin creates posts, but any future XSS/compromise or rich-text input would execute arbitrary scripts, especially since CSP is only in `Report-Only` mode. |
| S2 | **CSP Not Enforced (`Report-Only`)** | **High** | `next.config.mjs` | `Content-Security-Policy-Report-Only` logs violations without blocking script injection. Also uses `'unsafe-inline'` for `script-src`. |
| S3 | **No Server-Side Size/Magic-Byte Check on PDF Upload** | **High** | `src/app/api/admin/products/route.js` | Accepts `form.get("pdf")` without checking `file.size` (DoS/memory exhaustion risk) or verifying `%PDF-` magic bytes / MIME type. |
| S4 | **Store `/api/verify` Does Not Confirm Capture via Razorpay API** | **Medium** | `src/app/api/verify/route.js` | Unlike `/api/credits/verify`, store verification relies solely on HMAC signature without fetching payment status/amount from Razorpay to verify `captured` state. |
| S5 | **In-Memory Rate Limiter Bypassable on Serverless** | **Medium** | `src/lib/ratelimit.js` | Process-local `Map` does not persist across Vercel serverless cold starts or parallel lambdas. Also trusts `x-forwarded-for` first value if not behind trusted proxy (Vercel sets `x-forwarded-for` / `x-real-ip`). |
| S6 | **No Supabase RLS Policies Documented/Applied in Repo** | **Medium** | `prisma/schema.prisma`, `supabase` | App accesses Postgres via Prisma (which typically connects as `postgres` bypassing RLS), while Supabase client keys (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) exist in browser/middleware. Any table exposed via Supabase PostgREST without RLS enabled is potentially readable/writable via the public anon key! |
| S7 | **Single Shared Admin Password & No Audit Trail** | **Medium** | `src/app/api/admin/login/route.js`, `prisma/schema.prisma` | Admin panel uses a shared `ADMIN_PASSWORD` instead of per-admin user accounts, and has no `AuditLog` tracking who approved/rejected teachers or edited leads. |
| S8 | **Missing Forgot Password & Account Suspension Enforcement on Existing JWTs** | **Medium** | `src/app/login/page.jsx`, `src/lib/guards.js` | `getCurrentUser` properly checks `profile.status === "active"`, which is good, but `middleware.js` only checks Supabase `getUser()`, allowing suspended users to hit server components until `requireUser()` runs. No password reset flow exists. |
| S9 | **Weak Input Validation on Admin Posts API** | **Low** | `src/app/api/admin/posts/route.js` | Manual truthy checks instead of Zod schema; `PUT` does not handle missing post ID with `404`. |
| S10 | **Checkout Success Token Not Cross-Checked Against `orderId`** | **Low** | `src/app/checkout/success/page.jsx` | Renders download link `/api/download/${token}` using URL `token` query param without checking that `verifyDownloadToken(token) === order.id`. (Download endpoint itself validates token, so impact is minor UX confusion.) |

## 3. Business Impact

- **S6 (Missing RLS on Supabase tables)** is a critical architectural check: if `Profile` (with `phone`, `email`) or `Lead` is in Supabase's `public` schema without RLS enabled, anyone with the public `NEXT_PUBLIC_SUPABASE_ANON_KEY` could query Supabase REST APIs directly!
- **S1/S2** could allow malicious script execution if any untrusted HTML enters blog or profile rendering.

## 4. Technical Impact

- Security fixes are localized and require no stack changes: enable RLS on all Supabase `public` tables, sanitize `marked` output, enforce CSP, add upload validation, and add `AuditLog` + per-admin RBAC or hardened admin workflow.

## 5. Recommended Solution & Implementation Priority

1. **Immediate (Stage 3 / Security):** Verify and enable **Row Level Security (RLS)** on all `public` tables in Supabase PostgreSQL (deny-all for `anon`/`authenticated` PostgREST where Prisma handles access, or granular policies) so `NEXT_PUBLIC_SUPABASE_ANON_KEY` cannot dump `Profile`/`Lead` data.
2. **High:** Sanitize Markdown HTML output (`sanitize-html` or safe renderer), enforce `Content-Security-Policy` after testing Razorpay/AdSense/Analytics compatibility, add file size + magic-byte validation on all uploads (teacher photos, certificates, PDFs).
3. **Medium:** Align `/api/verify` with Razorpay `payments.fetch`, add Zod validation to `/api/admin/posts`, implement `AuditLog`, and upgrade rate limiting for Vercel multi-instance deployment.
