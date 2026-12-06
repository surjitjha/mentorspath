# Testing Strategy — MentorsPath

**Target Domain:** `https://mentorspath.studymats.com`  
**Rule:** Never use real student or parent personal data in automated tests.

---

## 1. Test Layers

1. **Unit & Security Logic Tests (`node --test tests/unit/*.test.mjs`):**
   - Pure business rules (`decideExpress`, `decideRespond` in `src/lib/interest-rules.js`).
   - Security helpers (`sanitizeHtml`, `hasContactInfo`, `verifyCheckoutSignature`).
   - Profile completion & SEO metadata uniqueness (`computeTeacherCompletion`, `ROHINI_SECTOR_PAGES`, `SUBJECT_PAGES`).
   - Runs with `npm test` (zero external dependencies).
2. **Production Build & Static Analysis:**
   - `npx prisma validate` & `npx prisma generate`
   - `npm run build` (`next build`) verifying all Server/Client components, metadata, static params, and API routes.
3. **End-to-End, Responsive & SEO Verification (`tests/e2e/smoke.spec.mjs`):**
   - Configured in `playwright.config.mjs` across 3 viewports: Mobile (`390x844`), Tablet (`768x1024`), Desktop (`1280x800`).
   - Verifies HTTP `200`, single `<h1>`, `<link rel="canonical">`, `/robots.txt`, `/sitemap.xml`, and auth redirect guards for private routes (`/student`, `/teacher`, `/dashboard`, `/credits`, `/notifications`).
   - Run locally against a running app via: `npx playwright test` (after `npm install -D @playwright/test && npx playwright install chromium`).
