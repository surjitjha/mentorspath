# MentorsPath — Coaching Website (Next.js)

IGNOU solved assignments & notes store + 1-on-1 CBSE Maths tuition booking,
with Razorpay payments, secure PDF delivery, and an admin dashboard.

---

## 1. First-time setup (do this once)

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# now open .env and fill in real values (see section 2 below)

# 3. Create the database tables
npm run db:push

# 4. Add sample products (so the site isn't empty)
npm run db:seed

# 5. Start the dev server
npm run dev
```

Open **http://localhost:3000** — your site is live locally.
Open **http://localhost:3000/admin** — log in with the `ADMIN_PASSWORD` you set in `.env`.

---

## 2. Environment variables — what each one means

| Variable | What it is | Where to get it |
|---|---|---|
| `DATABASE_URL` | Database location | Leave as-is for local dev (SQLite file) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Payment gateway keys | [Razorpay Dashboard → API Keys](https://dashboard.razorpay.com/app/keys) — use **Test Mode** keys first |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Same Key ID, exposed to the browser (safe — it's public by design) | Same as above |
| `JWT_SECRET` | Signs secure download links & admin sessions | Generate with `openssl rand -base64 32` |
| `ADMIN_PASSWORD` | Password for `/admin` | Choose your own — change before going live |
| `RAZORPAY_WEBHOOK_SECRET` | Backup payment confirmation (optional but recommended) | Set when configuring the webhook (step 4 below) |

---

## 3. How the payment flow works (so you understand what you're running)

1. Student clicks **Buy** → `/api/checkout` creates a Razorpay order.
2. Razorpay's popup opens, student pays.
3. On success, `/api/verify` checks the payment **signature** (cryptographic
   proof it's real) and marks the order `paid` in the database.
4. A **time-limited download link** (expires in 30 minutes) is generated —
   the actual PDF file lives outside the public folder, so nobody can guess
   the URL and download it for free.
5. As a safety net, `/api/webhook` also listens for Razorpay's own
   `payment.captured` event — this covers the rare case where a student
   closes the browser right after paying, before step 3 finishes.

---

## 4. Setting up Razorpay properly (needed before real payments work)

1. Create a Razorpay account → complete **KYC** (PAN + bank account). This
   takes 1–3 days to get approved for live payments; test mode works
   immediately.
2. Go to **Settings → API Keys**, generate keys, paste into `.env`.
3. Go to **Settings → Webhooks**, add:
   - URL: `https://yourdomain.com/api/webhook`
   - Active events: `payment.captured`
   - Set a secret → paste it into `.env` as `RAZORPAY_WEBHOOK_SECRET`
4. Test everything in **Test Mode** first (use Razorpay's test card numbers
   from their docs) before switching to live keys.

---

## 5. Using the Admin Dashboard

Go to `/admin`, log in with your `ADMIN_PASSWORD`. From the dashboard you can:
- **Add new products** — upload the real solved-assignment/notes PDF, set
  price, category, and mark bestsellers. No developer needed for this.
- **View orders** — see who paid, for what, and the status.
- **View tutor demo requests** — leads from the "Book a Free Demo Class" form.

⚠️ **Important:** Replace the 4 sample products (seeded for demo) with your
real solved assignments before going live — the seeded PDFs are just
placeholder text files.

---

## 6. Content you must add yourself (I can't create this for you)

- Real solved assignment / notes PDFs (your own original work)
- Your name, photo, bio, and credentials in the Tutor section
  (`src/app/page.jsx` and `src/app/tutor/page.jsx` — search for "Your Name Here")
- Real testimonials, once you have them (currently sample placeholders in
  the same files)
- Your WhatsApp number (`src/components/Footer.jsx` — search for `wa.me`)

---

## 7. Going live (deployment)

**Easiest path — Vercel + free-tier Postgres:**

1. Push this project to a GitHub repo.
2. Sign up at [vercel.com](https://vercel.com), import the repo.
3. Create a free Postgres database — [Neon](https://neon.tech) or
   [Supabase](https://supabase.com) both work well.
4. In `prisma/schema.prisma`, change:
   ```prisma
   datasource db {
     provider = "postgresql"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
5. In Vercel's project settings, add all the environment variables from
   your `.env` (with your Postgres URL and **live** Razorpay keys).
6. Deploy. Run `npx prisma db push` once (via Vercel's CLI or a one-off
   script) to create tables on the new database, then re-run your seed or
   add products via `/admin`.
7. ⚠️ **PDF storage note:** Vercel's filesystem is temporary — uploaded
   PDFs via `/admin` will NOT persist across deployments. For production,
   swap the `storage/pdfs` file-writing in
   `src/app/api/admin/products/route.js` to upload to a proper file store
   like **Cloudflare R2** or **Supabase Storage** instead of local disk.
   (Ask me when you're ready for this — it's a small, contained change.)
8. Buy a domain, point it to Vercel, update `NEXT_PUBLIC_SITE_URL`.

---

## 8. SEO checklist before launch

- [ ] Update page titles/descriptions in each `page.jsx` (`export const metadata`)
- [ ] Submit sitemap to Google Search Console
- [ ] Make sure Terms, Privacy, and Refund Policy pages are linked in the footer (already done)
- [ ] Add Google Analytics (ask me to wire this in when ready)

---

## Project structure quick reference

```
src/app/            → pages (home, products, tutor, admin, checkout success, legal)
src/app/api/        → backend routes (checkout, verify, webhook, download, leads, admin)
src/components/     → reusable UI pieces
src/lib/            → prisma client, razorpay client, auth/token helpers
prisma/schema.prisma → database tables
storage/pdfs/       → real PDF files live here (NOT publicly accessible directly)
```

Questions or want the next feature (cart for multiple items, coupon codes,
recorded course video hosting, cloud file storage)? Just ask.
