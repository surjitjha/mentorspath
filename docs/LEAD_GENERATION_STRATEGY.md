# Lead Generation & Conversion Strategy — MentorsPath

**Primary KPI:** Qualified home tuition enquiries in Rohini, Delhi (`Lead` + `Requirement` records).

---

## 1. Conversion Funnels

1. **Public Enquiry Funnel (`/post-tuition-requirement`, `/home-tuition-in-rohini`, `/locations/rohini/[sector]`, `/find-tutors/[subject]`):**
   - Low-friction, no-login-required `LeadRequirementForm` capturing class, subject, board, tuition type, Rohini sector, timings, budget, and private contact details.
   - Instant confirmation screen displaying a unique Lead Reference ID (`MP-YYMMDD-XXXX`) and optional prompt to create a Parent dashboard account.
2. **Homepage Search Funnel (`/`):**
   - Hero search widget (`HeroSearchBox`) routes parents directly to `/find-tutors` filtered by Rohini locality, subject, and class level.
   - Clear three-way CTA hierarchy: **Post Tuition Requirement** (Primary) · **Find a Suitable Tutor** (Secondary) · **Become a Tutor** (Supply).
3. **Tutor Supply Funnel (`/become-a-tutor` -> `/signup?role=teacher` -> `/teacher`):**
   - Progress bar (`computeTeacherCompletion`), profile photo & optional certificate upload, and clear verification status lifecycle.

---

## 2. Lead Attribution & CRM Workflow

- **Attribution Captured Automatically (`LeadRequirementForm` -> `POST /api/leads`):**
  - `landingPage`, `referrer`, `utmSource`, `utmMedium`, `utmCampaign`, `createdAt`.
- **Duplicate Protection:**
  - Same mobile + subject within 10 minutes returns existing `leadCode` without creating spam rows.
  - Same mobile within 14 days sets `isDuplicate = true` for admin visibility.
- **Admin Follow-Up Pipeline (`/admin/dashboard` -> Leads CRM):**
  - Statuses: `new` -> `contacted` -> `assigned` -> `demo_scheduled` -> `converted` / `closed` / `duplicate`.
  - Admin can assign any lead to an approved tutor (`LeadAssignment`), log internal notes (`LeadActivity`), and notify the assigned tutor in-app.

---

## 3. Analytics & Integration Readiness

Environment variables wired in `src/app/layout.jsx` and `src/components/Footer.jsx`:
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` — Google Analytics 4 (`gtag.js`)
- `NEXT_PUBLIC_GTM_ID` — Google Tag Manager
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — WhatsApp support link
- Google Search Console verification via DNS TXT or meta tag when configuring `mentorspath.studymats.com`.
