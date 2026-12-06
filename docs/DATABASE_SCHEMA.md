# Database Schema & Architecture — MentorsPath

**Database:** PostgreSQL (Supabase)  
**ORM:** Prisma (`prisma/schema.prisma`)  
**Migration Policy:** Additive, backward-compatible migrations (`prisma migrate` / `prisma db push` in dev with documented SQL for RLS and storage). Existing store tables (`Product`, `Order`, `Post`, `WebhookEvent`, `CreditPackage`, `CreditWallet`, `CreditPurchase`, `CreditTransaction`, `ContactUnlock`) are preserved intact.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    Profile ||--o| TeacherProfile : "has optional"
    Profile ||--o{ Requirement : "posts"
    Profile ||--o{ Lead : "optional user"
    Profile ||--o{ Notification : "receives"
    Profile ||--o{ SavedOpportunity : "saves"
    Profile ||--o{ AuditLog : "acts"
    Profile ||--o{ CreditWallet : "owns"
    Profile ||--o{ CreditPurchase : "buys"

    TeacherProfile ||--o{ TeacherSubject : "teaches"
    TeacherProfile ||--o{ TeacherLanguage : "speaks"
    TeacherProfile ||--o{ TeacherVerification : "verified by"
    TeacherProfile ||--o{ Interest : "participates"
    TeacherProfile ||--o{ LeadAssignment : "assigned"

    Subject ||--o{ TeacherSubject : "mapped"
    Subject ||--o{ TeacherLanguage : "medium"
    Subject ||--o{ Requirement : "subject"
    Subject ||--o{ Requirement : "language"

    Location ||--o{ Requirement : "optional locality"

    Requirement ||--o{ Interest : "receives"
    Requirement ||--o{ SavedOpportunity : "saved"

    Interest ||--o{ ContactUnlock : "unlocked"

    Lead ||--o{ LeadAssignment : "assigned to"
    Lead ||--o{ LeadActivity : "tracked via"
```

---

## 2. Core Entities & Schema Enhancements

### 2.1 Existing Entities Preserved & Extended (Migration-Safe)

1. **`Profile`** (maps to Supabase Auth `auth.users.id`)
   - Existing: `id` (UUID PK), `email` (unique), `fullName`, `role` (`student` | `teacher` | `admin`), `status` (`active` | `suspended`), `phone` (private), `createdAt`, `updatedAt`.
   - **Additions:**
     - `accountType String @default("parent")` (`student` | `parent` | `teacher` | `admin`)
     - `emailVerified Boolean @default(false)`
     - `phoneVerified Boolean @default(false)`
     - `deletedAt DateTime?` (soft deletion support)

2. **`TeacherProfile`**
   - Existing: `userId` (UUID PK/FK -> `Profile`), `headline`, `bio`, `yearsExp`, `qualification`, `classes` (`String[]`), `mode` (`online` | `offline` | `both`), `city`, `locality`, `availability`, `photoUrl`, `status`, `adminNote`, `submittedAt`, `createdAt`, `updatedAt`.
   - **Additions:**
     - `preferredLocations String[] @default([])` (e.g., `["Sector 7", "Sector 15", "Rohini"]`)
     - `expectedFeeMin Int?` / `expectedFeeMax Int?` (paise/hr or session summary)
     - `isVisible Boolean @default(true)` (teacher visibility toggle)
     - `verificationStatus String @default("unverified")` (`unverified` | `pending` | `verified` | `rejected`) — **strictly controls the Verified badge!**
     - `verifiedAt DateTime?`
     - `certificatePaths String[] @default([])` (private Supabase Storage paths)
   - **Status Normalization:** Support existing `"draft"`, `"submitted"`, `"approved"`, `"rejected"`, plus `"suspended"` (mapped cleanly to PRD's Pending / Active / Rejected / Suspended lifecycle).
   - **Indexes:** `@@index([status, verificationStatus, isVisible, city])`

3. **`Requirement`** (Authenticated Student/Parent Tuition Requirements)
   - Existing: `id`, `ownerId`, `className`, `subjectId`, `languageId`, `mode`, `city`, `locality`, `budgetPerHour`, `description`, `status` (`open` | `paused` | `closed`), `createdAt`, `updatedAt`.
   - **Additions:**
     - `board String @default("CBSE")` (`CBSE` | `ICSE` | `IB` | `IGNOU` | `State Board` | `Other`)
     - `tuitionType String @default("home")` (`home` | `online` | `one_to_one` | `group`)
     - `locationId String?` (optional FK -> `Location`)
     - `landmark String @default("")` (private/masked publicly)
     - `preferredDays String @default("")`
     - `preferredTiming String @default("")`
   - **Indexes:** `@@index([status, className])`, `@@index([status, city, locality])`, `@@index([ownerId, status])`

4. **`Lead`** (Public & Conversion Tuition Enquiries — both guest `/post-tuition-requirement` and `/tutor`)
   - Existing: `id`, `name`, `phone`, `studentClass`, `message`, `status`, `createdAt`.
   - **Additions (all nullable/defaulted so existing rows remain valid):**
     - `leadCode String? @unique` (human-readable e.g. `MP-261206-A1B2`)
     - `userId String? @db.Uuid` (optional FK -> `Profile`)
     - `email String @default("")`
     - `subjectName String @default("")`
     - `board String @default("")`
     - `tuitionType String @default("home")`
     - `mode String @default("offline")`
     - `city String @default("Delhi")`
     - `locality String @default("")`
     - `landmark String @default("")`
     - `preferredDays String @default("")`
     - `preferredTiming String @default("")`
     - `budgetText String @default("")`
     - `landingPage String @default("")`
     - `referrer String @default("")`
     - `utmSource String @default("")`
     - `utmMedium String @default("")`
     - `utmCampaign String @default("")`
     - `followUpAt DateTime?`
     - `isDuplicate Boolean @default(false)`
     - `updatedAt DateTime @updatedAt`
   - **Statuses:** `new` | `contacted` | `assigned` | `demo_scheduled` | `converted` | `closed` | `duplicate`
   - **Indexes:** `@@index([phone, createdAt])`, `@@index([status, createdAt])`, `@@index([locality])`

### 2.2 New Supporting Marketplace & Admin Entities

5. **`Location`** (Scalable Locality Directory — starts with Rohini Sectors, expandable to Delhi NCR & other cities)
   - `id`, `slug` (unique, e.g. `rohini-sector-7`), `city` (`Delhi`), `area` (`Rohini`), `name` (`Sector 7`), `pincode` (`110085`), `isActive` (`true`), `sortOrder`, `createdAt`.
   - `@@index([city, area, isActive])`

6. **`TeacherVerification`** (Audit trail of teacher verification & document review)
   - `id`, `teacherId` (FK -> `TeacherProfile`), `status` (`pending` | `verified` | `rejected`), `documentType`, `documentPath`, `notes`, `reviewedBy`, `reviewedAt`, `createdAt`.

7. **`LeadAssignment`** (Admin assigns a `Lead` to an eligible `TeacherProfile` and tracks teacher response)
   - `id`, `leadId` (FK -> `Lead`), `teacherId` (FK -> `TeacherProfile`), `status` (`assigned` | `accepted` | `declined` | `demo_done` | `converted`), `assignedBy`, `note`, `createdAt`, `updatedAt`.
   - `@@unique([leadId, teacherId])`

8. **`LeadActivity`** (Admin CRM notes, calls, follow-ups on Leads)
   - `id`, `leadId` (FK -> `Lead`), `actor` (`String`), `action` (`status_change` | `note` | `assign` | `follow_up`), `note`, `createdAt`.

9. **`SavedOpportunity`** (Teachers bookmark `Requirement` items)
   - `teacherId` (UUID), `requirementId` (String), `createdAt` (`@@id([teacherId, requirementId])`).

10. **`AuditLog`** (Security & Admin Governance)
    - `id`, `actorId` (`String`, e.g. UUID or `"admin_password"`), `actorRole`, `action` (e.g. `teacher.approve`, `teacher.suspend`, `lead.assign`), `targetType`, `targetId`, `metadata` (`Json?`), `ipAddress`, `createdAt`.
    - `@@index([targetType, targetId])`, `@@index([createdAt])`

11. **`PlatformSetting`** (Admin-configurable key/value settings, FAQs, site toggles)
    - `key` (`@id`), `value` (`Json`), `updatedAt`.

---

## 3. Supabase Security, RLS & Storage Plan

### 3.1 Row Level Security (RLS)
Because `NEXT_PUBLIC_SUPABASE_ANON_KEY` is exposed to browser clients and Supabase auto-exposes `public` schema tables over PostgREST unless RLS is enabled:
- **Mandatory SQL migration (`prisma/supabase-rls.sql`):** Enable `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on **every** table in `public` (`Profile`, `TeacherProfile`, `TeacherSubject`, `TeacherLanguage`, `Requirement`, `Interest`, `Lead`, `LeadAssignment`, `LeadActivity`, `TeacherVerification`, `CreditWallet`, `CreditPurchase`, `CreditTransaction`, `ContactUnlock`, `Notification`, `AuditLog`, `Product`, `Order`, `Post`, `WebhookEvent`, `Subject`, `Location`, `SavedOpportunity`, `PlatformSetting`).
- Because Next.js API routes and Server Components access Postgres through Prisma (server-side role), **deny direct PostgREST `anon` access** on all sensitive tables (`Profile`, `Lead`, `Order`, `Credit*`, `ContactUnlock`, `AuditLog`, `Notification`, `TeacherVerification`, `LeadAssignment`, `LeadActivity`).
- Never import `src/lib/supabase.js` (`SUPABASE_SERVICE_ROLE_KEY`) in any `"use client"` file.

### 3.2 Storage Buckets (Supabase Storage)
- `pdfs` (private bucket, existing) — IGNOU notes/assignments served via 60s signed URLs.
- `teacher-avatars` (public or signed URLs, max 2 MB, `image/jpeg`, `image/png`, `image/webp` only, magic-byte checked).
- `teacher-docs` (**private** bucket, max 5 MB, PDF/JPG/PNG only, admin-only signed URL review — never publicly readable).
