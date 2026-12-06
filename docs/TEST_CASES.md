# Test Cases — MentorsPath

| ID | Category | Test Case | Expected Result | Status |
|---|---|---|---|---|
| TC-A01 | Auth | Teacher/Student/Parent signup with valid details + T&C | Account created, confirmation email sent, `Profile` created with `role !== "admin"` | Implemented |
| TC-A02 | Auth | Attempt role escalation (`role: "admin"`) on `/api/auth/signup` | Rejected by Zod enum (`400`) | Implemented |
| TC-A03 | Auth | Forgot Password (`/forgot-password`) -> Reset (`/reset-password`) | Generic non-enumerating success message; password updated after recovery link | Implemented |
| TC-A04 | Auth | Unauthenticated access to `/student`, `/teacher`, `/dashboard`, `/credits`, `/notifications` | Redirected to `/login` by `middleware.js` | Covered in E2E |
| TC-T01 | Teacher | Save draft, compute completion %, submit for review | Status transitions `draft` -> `submitted`, `TeacherVerification` created | Implemented |
| TC-T02 | Teacher | Upload photo (>2 MB or non-image) or certificate | Rejected on size/magic-byte mismatch | Implemented |
| TC-T03 | Teacher | Toggle profile visibility & edit approved profile | `isVisible` updated cleanly; suspended users blocked (`403`) | Implemented |
| TC-S01 | Student | Post requirement via `/post-tuition-requirement` (guest) | Saved to `Lead` with `MP-...` code, attribution, duplicate guard | Implemented |
| TC-S02 | Student | Create, edit, pause/resume, close requirement in `/student` | Max 5 active enforced; closed cannot reopen | Implemented |
| TC-M01 | Admin | Approve & verify teacher via `/api/admin/teachers/[id]` | Teacher becomes `approved` + `verified`, `AuditLog` written, notification sent | Implemented |
| TC-M02 | Admin | Assign Lead to approved teacher & update status | `LeadAssignment` + `LeadActivity` + `AuditLog` + teacher notification created | Implemented |
| TC-M03 | Admin | Unauthenticated request to `/api/admin/*` | Returns `401 Unauthorized` | Implemented |
| TC-SEC1 | Security | XSS payload in blog Markdown (`<script>`, `onclick`, `javascript:`) | Stripped by `sanitizeHtml()` | Automated (`npm test`) |
| TC-SEC2 | Security | Contact info (phone/email/URL) in teacher bio or requirement text | Blocked by `hasContactInfo()` (`400`) | Automated (`npm test`) |
| TC-SEO1 | SEO | All public pages have unique `title`, `canonical`, single `<h1>` | Verified in `tests/e2e/smoke.spec.mjs` & `npm run build` | Covered in E2E |
| TC-SEO2 | SEO | `robots.txt` blocks `/admin`, `/student`, `/teacher`; `sitemap.xml` includes Rohini sectors | Validated in E2E smoke suite | Covered in E2E |
