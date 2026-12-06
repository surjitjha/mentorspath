# Functional Audit — MentorsPath

**Audit Date:** 2026-12-06  
**Target Product:** Two-Sided Home Tuition Marketplace (Rohini, Delhi)

---

## 1. Current Condition

The repository has evolved from an **IGNOU Solved Assignments Store + 1-on-1 CBSE Maths Tutor** site into a partially implemented **Tutor–Student Marketplace**. The database schema and backend APIs for the marketplace are well-structured, but the public website, admin control plane, and user onboarding journeys are incomplete or misaligned with the Rohini Home Tuition Marketplace objective.

## 2. Identified Problems

| # | Area | Severity | Current Problem |
|---|---|---|---|
| F1 | **Missing Admin Marketplace Controls** | **Critical** | Admin dashboard (`/admin/dashboard`) has zero functionality for reviewing submitted teacher profiles, verifying credentials, suspending accounts, managing student accounts, managing tuition requirements/leads, or moderating subjects. |
| F2 | **Homepage & Public Pages Misaligned** | **Critical** | `/` (`page.jsx`), `/tutor`, `/products`, and `/about` pitch IGNOU solved assignments and a single unnamed Maths tutor (`"Your Name Here"`), with zero mention of Rohini, Delhi home tuition, locality search, or tutor/parent marketplace CTAs. |
| F3 | **Fabricated Stats & Placeholder Testimonials** | **High** | `page.jsx`, `tutor/page.jsx`, and `about/page.jsx` contain hardcoded claims (`500+ Students Helped`, `50+ IGNOU Subjects`, `4.9★`, `200+ Students`, and 3 static testimonials) and `"Your Name Here"`. Violates Non-Negotiable Rules 11 & 12. |
| F4 | **Teacher Profile Locked After Submission** | **High** | Once a teacher submits or is approved, `TeacherProfileForm` is hidden (`showSummary = true`) and `/api/teacher/profile` returns HTTP `409`. Teachers cannot edit availability, rates, bio, or visibility, nor upload profile photos or certificates. |
| F5 | **Public Tuition Requirement Funnel Missing** | **High** | Parents must sign up, confirm email, log in, save phone, and then click "+ Add a learning requirement" on `/student`. There is no streamlined `/post-tuition-requirement` conversion funnel or public tutor directory `/find-tutors`. |
| F6 | **Missing Password Reset & Account Settings** | **High** | `/login` has no "Forgot Password" flow. Users cannot change their password, update their full name, or distinguish Student vs Parent account types. |
| F7 | **Unverified Badge Without Verification** | **High** | `TeacherCard.jsx` always displays `✓ Verified` for `status = "approved"` profiles, and `/student/teachers` calls all results "verified teachers", even though no document/ID verification workflow exists. |
| F8 | **Header & Mobile Nav Disconnect** | **Medium** | `Header.jsx` always displays `Log in` / `Sign up` (even when authenticated) and has no mobile menu; `BottomNav.jsx` only links to store/tutor/blog. |
| F9 | **Requirement Editing Missing** | **Medium** | Parents can pause/resume/close a requirement (`RequirementList.jsx`), but cannot edit its budget, description, mode, or locality. |
| F10 | **Legal & Trust Pages Incomplete** | **Medium** | `/privacy` and `/terms` only describe the PDF store and demo form; `/disclaimer` and `/how-it-works` pages do not exist. |

## 3. Business Impact

- Visitors arriving for home tuition in Rohini see IGNOU PDF assignments and placeholder `"Your Name Here"` text, severely hurting trust and conversion.
- Teachers who register get stuck permanently in `"submitted"` status because admins cannot approve them.
- Parents seeking a tutor face high friction before they can submit a requirement.

## 4. Technical Impact

- Existing marketplace backend (`Interest`, `CreditWallet`, `CreditTransaction`, `ContactUnlock`, `Requirement`, `TeacherProfile`) provides a strong foundation that can be extended rather than rewritten.

## 5. Recommended Solution & Implementation Priority

1. **P0 (Stage 1–3):** Resolve business model clarifications in `PRD.md` (IGNOU store retention vs pivot, Contact Credits vs free parent enquiries, anonymous vs authenticated lead posting).
2. **P0 (Stage 4–7):** Build Admin Teacher Verification & Lead Management; refactor public site (`/`, `/find-tutors`, `/locations/rohini/*`, `/post-tuition-requirement`, `/become-a-tutor`, `/how-it-works`, `/contact`, `/disclaimer`); remove all fake stats/testimonials.
3. **P1 (Stage 5–6):** Add Forgot Password, profile photo/document upload, teacher profile editing, requirement editing, and auth-aware `Header` / `BottomNav`.
