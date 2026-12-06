# Vercel Deployment Guide — MentorsPath

**Target Production Domain:** `https://mentorspath.studymats.com`  
**Stack:** Next.js 14 (App Router) · Prisma · Supabase (PostgreSQL, Auth, Storage) · Razorpay

---

## 1. Prerequisites (Supabase & Database)

1. **Push Schema to Production Postgres:**
   ```bash
   npx prisma db push
   ```
2. **Apply Row Level Security (RLS):**
   - Open **Supabase Dashboard → SQL Editor** and execute the entire `prisma/supabase-rls.sql` script.
3. **Seed Initial Catalog Data:**
   ```bash
   node prisma/seed-subjects.js
   node prisma/seed-locations.js
   node prisma/seed-credit-packages.js
   node prisma/seed-blog.js
   ```
4. **Create Storage Buckets (Supabase Dashboard → Storage):**
   - `pdfs` (Private) — IGNOU study material PDFs
   - `teacher-docs` (Private) — Teacher qualification/ID certificates
   - `teacher-avatars` (Public or signed) — Teacher profile photographs
5. **Configure Supabase Auth Redirect URLs (Authentication → URL Configuration):**
   - Site URL: `https://mentorspath.studymats.com`
   - Redirect URLs:
     - `https://mentorspath.studymats.com/auth/callback`
     - `https://mentorspath.studymats.com/auth/callback?type=recovery&next=/reset-password`

---

## 2. Vercel Project & Environment Variables

Connect the GitHub repository in **Vercel Dashboard → Add New Project** (Framework Preset: **Next.js**).
Build Command: `npm run build` (`postinstall` automatically runs `prisma generate`).

Add these Environment Variables in **Vercel → Settings → Environment Variables** (Production & Preview):

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase Postgres **pooled** connection string (`:6543/postgres?pgbouncer=true`) |
| `DIRECT_URL` | Supabase Postgres **direct** connection string (`:5432/postgres`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anon public key |
| `SUPABASE_URL` | Same Supabase Project URL (server-side) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Service Role secret key (server-side only) |
| `JWT_SECRET` | Random secret (`>= 32` chars, e.g. `openssl rand -base64 32`) |
| `ADMIN_PASSWORD` | Strong admin login password (`>= 12` chars) |
| `NEXT_PUBLIC_SITE_URL` | `https://mentorspath.studymats.com` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay keys (Test for preview, Live for production) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay public Key ID |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook secret for `https://mentorspath.studymats.com/api/webhook` (`payment.captured`) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional (recommended for multi-instance rate limiting) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_GTM_ID` | Optional GA4 / Tag Manager IDs |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional support WhatsApp (`91XXXXXXXXXX`) |

---

## 3. Custom Domain & DNS (`mentorspath.studymats.com`)

1. In **Vercel → Project Settings → Domains**, add `mentorspath.studymats.com`.
2. In your DNS provider for `studymats.com`, add the CNAME record provided by Vercel:
   - **Type:** `CNAME`
   - **Name / Host:** `mentorspath`
   - **Value:** `cname.vercel-dns.com` (or project-specific CNAME shown in Vercel)
3. Wait for DNS propagation and verify Vercel issues the SSL certificate (HTTPS enforced automatically).

---

## 4. Post-Deployment Smoke Verification

1. Verify `https://mentorspath.studymats.com/` loads over HTTPS with `200 OK`.
2. Check `https://mentorspath.studymats.com/robots.txt` and `https://mentorspath.studymats.com/sitemap.xml`.
3. Submit a test enquiry on `/post-tuition-requirement` and confirm it appears in `/admin/dashboard` with a `MP-...` Lead ID.
4. Test teacher signup -> profile submit -> admin Approve & Verify -> tutor visible on `/find-tutors`.
5. Submit `https://mentorspath.studymats.com/sitemap.xml` in Google Search Console.

---

## 5. Rollback Procedure

1. In **Vercel → Deployments**, select the last known healthy deployment and click **Promote to Production**.
2. Because all Prisma schema updates in this project are additive, older builds remain backward-compatible with new columns unless explicitly removed.
