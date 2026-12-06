# Performance & Scalability Architecture — MentorsPath

**Target Platform:** Vercel Serverless + Supabase PostgreSQL

---

## 1. Rendering & Caching Strategy

| Route Group | Strategy | Reason |
|---|---|---|
| `/`, `/become-a-tutor`, `/post-tuition-requirement`, `/how-it-works`, `/about`, `/contact`, `/faq`, `/privacy`, `/terms`, `/disclaimer`, `/refund-policy`, `/home-tuition-in-rohini`, `/locations/rohini` | **Static Site Generation (SSG)** | Zero DB hit on visit; instant CDN response on Vercel Edge Network |
| `/locations/rohini/[sector]`, `/find-tutors/[subject]`, `/home-tutors-in-rohini`, `/blog`, `/blog/[slug]` | **ISR (`revalidate = 300`)** | Fast cached HTML refreshed every 5 minutes as new tutors/posts publish |
| `/find-tutors`, `/products`, `/student/*`, `/teacher/*`, `/admin/*`, `/credits`, `/notifications` | **Dynamic SSR (`force-dynamic`)** | Personalized filters, authenticated sessions, and live admin operations |

---

## 2. Optimizations Applied

1. **Self-Hosted Fonts (`next/font/google`):** Replaced external `<link href="https://fonts.googleapis.com/...">` in `layout.jsx` with `Fraunces`, `Inter`, and `IBM_Plex_Mono` via `next/font/google` to eliminate render-blocking CSS and font-swap CLS.
2. **Database Indexes (`prisma/schema.prisma`):**
   - `TeacherProfile(status, verificationStatus, isVisible, city)`
   - `Requirement(status, className)`, `Requirement(status, city, locality)`, `Requirement(ownerId, status)`
   - `Lead(phone, createdAt)`, `Lead(status, createdAt)`, `Lead(locality)`
   - `LeadAssignment(teacherId, status)`, `LeadActivity(leadId, createdAt)`, `AuditLog(targetType, targetId)`
3. **Pagination:** `findTeachers` and `findRequirements` use `skip` / `take` + `count()` instead of unpaginated `take: 30`; admin dashboard queries are bounded (`take: 40–100`).
4. **Client Navigation:** Replaced `window.location.reload()` in interactive components with Next.js `useRouter().refresh()`.

---

## 3. Multi-City Expansion Readiness

- `Location` model (`city`, `area`, `slug`, `pincode`, `isActive`) and `TeacherProfile.preferredLocations` allow adding Pitampura, Dwarka, South Delhi, Noida, or Gurgaon via DB rows and route parameters without schema redesign.
- Modular Next.js App Router architecture avoids premature microservices while keeping APIs cleanly separated under `src/app/api/`.
