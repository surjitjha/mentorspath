# Product Requirements Document (PRD) — MentorsPath

**Domain:** `https://mentorspath.studymats.com`  
**Platform:** Vercel (Next.js App Router + PostgreSQL / Supabase)  
**Initial Target Market:** Rohini, Delhi, India (scalable to Delhi NCR & pan-India)  
**Version:** 1.0 (Stage 1 Baseline)  
**Date:** 2026-12-06

---

## 1. Executive Summary & Vision

MentorsPath is a two-sided home tuition discovery and lead generation marketplace designed initially for **Rohini, Delhi** (Sectors 1–37 and surrounding localities), with an architecture built to expand seamlessly to Delhi NCR and other cities.

Its primary goal is to **generate genuine home tuition enquiries** from parents/students and connect them reliably with **admin-verified home and online tutors**, backed by strong local SEO, privacy-first contact protection, and full admin operational control.

---

## 2. Business Model & Primary Objectives

### 2.1 User Categories
1. **Students / Parents** — seeking verified home or online tutors in Rohini and nearby areas.
2. **Teachers / Tutors** — qualified educators seeking home tuition and online teaching opportunities.
3. **Platform Administrator** — manages verification, lead quality, lead assignment, moderation, content/SEO, and operations.

### 2.2 Primary Business Objectives
- Generate high-intent, genuine home tuition enquiries via public SEO landing pages and structured lead forms.
- Help parents/students discover relevant, verified tutors by locality, subject, class/level, board, and mode.
- Help verified tutors discover and apply to relevant tuition opportunities.
- Provide administrators full control over teacher verification, user moderation, lead lifecycle management, and follow-up tracking.
- Build organic Google visibility for Rohini home tuition keywords without thin or fabricated pages.
- Protect all users' private contact details until authorized/unlocked per platform rules.

### 2.3 Confirmed Product & Architecture Defaults (Approved on "proceed")

Upon user approval (`"proceed."`), the following non-destructive defaults govern Stages 2–10:

1. **IGNOU Store (`/products`) & AdSense:** Existing IGNOU PDF store (`/products`, `/checkout/success`) and `/blog` routes are **preserved and hardened** as secondary offerings, while the **Homepage (`/`), primary navigation, and SEO architecture pivot to the Rohini Home Tuition Marketplace**. Placeholder AdSense IDs and fabricated stats/testimonials are removed.
2. **Lead Access & Monetization:** Parent/student tuition requirement submission (`/post-tuition-requirement`) is **100% free**. The existing **Contact Credits** system (`CreditPackage` / `ContactUnlock`) is preserved for self-serve mutual-interest phone unlocks, working alongside **Admin Lead Assignment** (`LeadAssignment`) for direct managed matching.
3. **Guest vs. Authenticated Requirement Submission:** Visitors can submit a tuition requirement **without logging in** via `/post-tuition-requirement` (creating a tracked `Lead` with unique `leadCode` and UTM/referrer attribution), while logged-in users on `/student` manage persistent `Requirement` records and `Interest` flows.
4. **Admin Authentication:** `/admin` preserves the existing `ADMIN_PASSWORD` gate (backward-compatible) **and** also supports authenticated `Profile.role === "admin"` sessions (DB-assigned only). Every sensitive admin mutation writes to `AuditLog`.

---

## 3. User Personas & Journeys

### Persona 1: Parent (Primary Demand Side — e.g., Rohini Sector 15)
- **Goal:** Find a trustworthy, experienced Maths/Science home tutor for their Class 8–12 child near their Rohini sector.
- **Pain Points:** Unverified listings on classifieds, spam calls from unvetted agents, difficulty filtering by Rohini sector, board (CBSE/ICSE), and budget.
- **Journey:**
  1. Searches Google (*"Maths home tuition in Rohini Sector 15"*) -> lands on `/locations/rohini/sector-15` or `/home-tuition-in-rohini`.
  2. Clicks **"Post Tuition Requirement"** (or browses `/find-tutors`).
  3. Submits structured requirement (Class, Subject, Board, Mode, Rohini Sector/Landmark, Budget, Timing, Mobile).
  4. Receives unique Lead ID confirmation; optionally logs into Student/Parent Dashboard (`/student`) to manage requirements, review interested/assigned verified tutors, and track status.

### Persona 2: Student (College / Competitive / Senior Secondary)
- **Goal:** Find a specialized 1-on-1 online or offline tutor (e.g., Accountancy Class 12, CUET, B.Com/BCA).
- **Journey:** Registers/posts requirement as `student` account type, filters tutors by subject/mode/rate, connects safely without exposing personal address or phone publicly.

### Persona 3: Teacher / Home Tutor (Supply Side)
- **Goal:** Receive genuine local home tuition leads in preferred Rohini sectors without paying upfront for fake leads.
- **Journey:**
  1. Visits `/become-a-tutor` -> signs up (`/signup?role=teacher`), verifies email.
  2. Completes Teacher Profile (experience, qualification, subjects, classes, hourly rates, modes, preferred Rohini sectors/locations, availability, bio, photo, optional certificates).
  3. Submits for verification (`Pending`).
  4. Admin verifies credentials & approves (`Active` + Verification Badge).
  5. Teacher browses eligible Tuition Opportunities (`/teacher/requirements`), saves or applies/expresses interest, tracks application status, and receives notifications.

### Persona 4: Platform Administrator
- **Goal:** Maintain high lead quality, prevent fake tutor badges, match parents with tutors quickly, and monitor conversion metrics.
- **Journey:**
  1. Logs into `/admin/dashboard`.
  2. Reviews Overview KPIs (Total Teachers, Pending Verifications, Students, New/Active/Converted Leads).
  3. Verifies teacher profiles & documents (`Approve` / `Reject` / `Suspend` with internal/admin notes).
  4. Reviews incoming leads, detects duplicates, assigns leads to suitable teachers, records follow-up dates/notes, and tracks conversion status.
  5. Manages Subjects, Locations/Localities, FAQs, Blog/SEO pages, and Audit Logs.

---

## 4. Core Feature Requirements Summary

### 4.1 Public Website & Conversion Pages
- **Homepage (`/`):** Hero with locality/subject/level search + primary CTAs (Find Tutor, Post Requirement, Become a Tutor), How It Works, Popular Tuition Categories, Popular Rohini Localities, Why Choose MentorsPath, FAQ, Final Lead CTA, Professional Footer. **Zero fake stats or fake testimonials.**
- **Discovery & Conversion Routes:**
  - `/find-tutors` & `/find-tutors/[subject]` (public verified tutor search — no phone/email/address leaked)
  - `/home-tuition-in-rohini`, `/home-tutors-in-rohini`, `/locations/rohini`, `/locations/rohini/[sector]` (unique, helpful local SEO landing pages)
  - `/become-a-tutor`, `/post-tuition-requirement`, `/how-it-works`, `/about`, `/contact`, `/faq`, `/privacy`, `/terms`, `/disclaimer`, `/refund-policy`
  - `/login`, `/signup`, `/forgot-password`

### 4.2 Teacher System
- Full profile fields (including preferred locations/sectors, photo, optional certificates, profile completion indicator, visibility toggle).
- Statuses: `pending` (draft/submitted), `active` (approved), `rejected`, `suspended`. Verification badge rendered **only** after admin verification.
- Modules: Overview, My/Edit Profile, Tuition Opportunities, Available Leads, My Applications & Status, Saved Opportunities, Notifications, Account Settings, Change Password, Logout.

### 4.3 Student / Parent System
- Account type (`student` | `parent`), mobile number, password reset, account settings.
- Modules: Overview, My Requirements, Post/Edit/Close Requirement, Interested/Assigned Teachers, Enquiry Status, Notifications, Logout.

### 4.4 Post Tuition Requirement & Lead Pipeline
- Structured fields: Name, Mobile, Email, Class/Level, Subject, Board/Curriculum, Tuition Type (`Home` / `Online` / `One-to-One` / `Group`), Mode, City & Locality (Rohini sectors + custom), Landmark (private/truncated), Preferred Days, Preferred Timing, Budget, Notes.
- Attribution capture: `landingPage`, `referrer`, `utmSource`, `utmMedium`, `utmCampaign`, `submittedAt`.
- Unique readable Lead ID (e.g. `MP-YYYYMMDD-XXXX`), duplicate submission guard, admin notification, and privacy protection (never expose full address or phone publicly).

### 4.5 Admin Control Plane (`/admin/dashboard`)
- Overview metrics & recent activity.
- Teacher Management (search, filter, approve/reject, document verification flag, suspend/reactivate, audit logged).
- Student/Parent Management (search, filter, suspend/reactivate).
- Lead Management (all enquiries + requirements, assign to teachers, status pipeline `new` -> `contacted` -> `assigned` -> `demo_scheduled` -> `converted` -> `closed`, internal notes, follow-up dates, duplicate flagging).
- Content Management (Subjects, Localities, FAQs, Blog posts, SEO metadata).
- System Management (Permissions/Roles, Audit Logs, Platform Settings).

---

## 5. Non-Functional Requirements

- **Security:** Server-side Zod validation, Supabase Auth + RLS policies on all `public` tables, signed URLs for private documents, sanitized HTML, enforced CSP, rate limiting, no client-trusted roles.
- **SEO:** Domain `https://mentorspath.studymats.com`, valid XML sitemap, `robots.txt` blocking private routes, `noindex` on auth/dashboards, semantic `<h1>`–`<h3>` hierarchy, accurate Schema.org JSON-LD.
- **Performance:** `next/font`, ISR/SSG on SEO pages, indexed Postgres queries, paginated listings, mobile-first responsive UI (360px–1440px).
- **Quality:** ESLint, unit tests, and Playwright E2E tests covering Auth, Teacher, Student, Admin, Security, SEO, and Responsive breakpoints.

---

## 6. Staged Execution Roadmap

| Stage | Scope | Status |
|---|---|---|
| **Stage 0** | Existing Project Discovery & Audit Reports | **Completed** |
| **Stage 1** | PRD, User Journeys, Roadmap & Clarification Sign-off | **In Progress (Awaiting Clarifications)** |
| **Stage 2** | UI/UX Design System (`DESIGN_SYSTEM.md`) & Database Schema Design (`DATABASE_SCHEMA.md`) | Not Started |
| **Stage 3** | Foundation (Cleanup, DB Migration, RLS, Auth + Forgot Password, Rate Limit, Shared Components) | Not Started |
| **Stage 4** | Public Website & Rohini Local SEO Landing Pages | Not Started |
| **Stage 5** | Student / Parent System & Public Requirement Funnel | Not Started |
| **Stage 6** | Teacher Registration, Verification Uploads & Dashboard | Not Started |
| **Stage 7** | Admin Control Plane (Verification, Users, Leads, Content, Audit Logs) | Not Started |
| **Stage 8** | Technical & Local SEO + Core Web Vitals Optimization | Not Started |
| **Stage 9** | Security Hardening + Automated QA (Playwright & Security Tests) | Not Started |
| **Stage 10** | Vercel Production Build, `mentorspath.studymats.com` Setup & Verification | Not Started |
