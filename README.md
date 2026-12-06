# MentorsPath — Home Tuition Marketplace & Lead Generation Platform

**Production Domain:** `https://mentorspath.studymats.com`  
**Primary Market:** Rohini, Delhi, India (built to scale across Delhi NCR & online)

MentorsPath connects parents and students with admin-verified home and online tutors while protecting private mobile numbers and residential landmarks. It also preserves support for study guides (`/blog`) and reference study materials (`/products`).

---

## Technology Stack

- **Framework:** Next.js 14 (App Router), React 18
- **Database & ORM:** PostgreSQL (Supabase) + Prisma 5
- **Authentication & Storage:** Supabase Auth (`@supabase/ssr`) & Supabase Storage
- **Validation & Security:** Zod, `jsonwebtoken`, strict CSP & security headers, allowlist HTML sanitization, Supabase RLS
- **Payments:** Razorpay (Contact Credits & Study Materials)

---

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Fill in DATABASE_URL, DIRECT_URL, Supabase keys, JWT_SECRET, ADMIN_PASSWORD, and Razorpay test keys

# 3. Push database schema
npm run db:push

# 4. Apply Supabase RLS policies
# Run prisma/supabase-rls.sql in your Supabase SQL Editor

# 5. Seed subjects, Rohini locations, credit packages, and starter blog posts
node prisma/seed-subjects.js
npm run db:seed:locations
node prisma/seed-credit-packages.js
node prisma/seed-blog.js

# 6. Start development server
npm run dev
```

---

## Key Routes

- **Public & Local SEO:** `/`, `/find-tutors`, `/find-tutors/[subject]`, `/home-tuition-in-rohini`, `/home-tutors-in-rohini`, `/locations/rohini`, `/locations/rohini/[sector]`, `/post-tuition-requirement`, `/become-a-tutor`, `/how-it-works`, `/about`, `/contact`, `/faq`, `/blog`
- **Auth:** `/signup`, `/login`, `/forgot-password`, `/reset-password`, `/auth/callback`
- **Dashboards:** `/student` (Parent/Student), `/teacher` (Tutor), `/admin` & `/admin/dashboard` (Operations Control Center)

---

## Testing & Build

```bash
# Unit & security logic tests
npm test

# Validate Prisma schema
npx prisma validate

# Production build
npm run build

# End-to-end tests (requires Playwright installed & dev/prod server running)
npx playwright test
```

---

## Deployment

See [docs/VERCEL_DEPLOYMENT.md](docs/VERCEL_DEPLOYMENT.md) for Vercel configuration, environment variables, Supabase RLS/Storage setup, and `mentorspath.studymats.com` DNS instructions.
