# Accessibility Audit — MentorsPath

**Audit Date:** 2026-12-06  
**Standard:** WCAG 2.1 Level AA

---

## 1. Current Condition

The existing UI includes a few good baseline accessibility practices:
- `:focus-visible` outline (`2px solid var(--red)`) in `src/app/globals.css`.
- `@media (prefers-reduced-motion: reduce)` rule disabling animations/transitions.
- Proper `<label htmlFor="...">` associations in most forms (`TutorForm`, `LoginPage`, `SignupPage`, `PostForm`, `ProductForm`) and `aria-label` on remove buttons in `SubjectMultiSelect`.

## 2. Identified Problems

| # | Accessibility Issue | Severity | Location | Details |
|---|---|---|---|---|
| A1 | **Low Color Contrast on `--ink-faint`** | **High** | `src/app/globals.css` | `--ink-faint: #8493A8` on `--card: #FFFFFF` (~3.0:1) and on `--paper: #EDF2F6` (~2.6:1) fails WCAG AA (4.5:1 for normal text). Used in table headers, breadcrumbs, metadata, and empty-state hints. |
| A2 | **Checkbox & Radio Inputs Stretched to 100% Width** | **High** | `src/app/globals.css`, `TeacherProfileForm.jsx`, `RequirementForm.jsx` | `.field input { width: 100%; padding: 11px 14px; }` applies to checkboxes and radios inside `.field`, breaking hit areas and visual alignment. |
| A3 | **Missing `<h1>` Heading Hierarchy** | **High** | `about/page.jsx`, `blog/page.jsx`, `blog/[slug]/page.jsx`, `products/page.jsx`, `tutor/page.jsx`, `privacy/page.jsx`, `terms/page.jsx`, `refund-policy/page.jsx`, `login/page.jsx`, `signup/page.jsx` | Pages start with `<h2>` directly, violating semantic landmark/heading order for screen readers. |
| A4 | **Interactive Autocomplete Missing ARIA & Keyboard Navigation** | **Medium** | `src/components/SubjectMultiSelect.jsx` | Dropdown options cannot be navigated via `ArrowUp`/`ArrowDown`/`Enter`/`Escape`, and lack `role="combobox"`, `role="listbox"`, `aria-expanded`. |
| A5 | **FAQ Accordion Missing `aria-expanded` & `aria-controls`** | **Medium** | `src/components/Faq.jsx` | Accordion `<button className="faq-q">` does not expose expanded/collapsed state (`aria-expanded`) to assistive tech. |
| A6 | **Unassociated / Unlabeled Form Inputs** | **Medium** | `StudentPhoneCard.jsx`, `TeacherProfileForm.jsx`, `RequirementForm.jsx`, `DiscoveryFilters.jsx` | `StudentPhoneCard` phone `<input>` has no `<label>` or `aria-label`; `SubjectMultiSelect` inputs inside `DiscoveryFilters`/`TeacherProfileForm` are not linked via `id`/`htmlFor`. |
| A7 | **Missing Skip-to-Content Link & Mobile Nav Focus Support** | **Low** | `Header.jsx`, `layout.jsx` | No "Skip to main content" link for keyboard users; desktop nav links are hidden on `< 900px` with no accessible mobile menu drawer (only `BottomNav` which lacks marketplace links). |
| A8 | **Emoji & Symbol-Only Visuals Without Text Alternatives** | **Low** | `page.jsx`, `products/page.jsx`, `BottomNav.jsx` | Decorative SVGs lack `aria-hidden="true"`; `BuyButton.jsx` uses `window.prompt()` which is hostile to screen readers and mobile UX. |

## 3. Business Impact

- Stretched checkbox/radio inputs and missing mobile navigation block parents and teachers on mobile devices from smoothly completing registration and requirement forms.
- Poor contrast makes secondary text hard to read outdoors on mobile screens.

## 4. Technical Impact

- Fixes are CSS and React component improvements with zero external dependency overhead.

## 5. Recommended Solution & Implementation Priority

1. **High:** Fix `.field input:not([type="checkbox"]):not([type="radio"])` selector in CSS; darken `--ink-faint` (or introduce accessible `--ink-muted` `>= 4.5:1`); restore single `<h1>` per page.
2. **Medium:** Add `aria-expanded` to `Faq.jsx`, keyboard/ARIA support to `SubjectMultiSelect.jsx`, explicit labels on all inputs, `aria-hidden="true"` on decorative icons, and replace `window.prompt()` in `BuyButton.jsx`.
3. **Low:** Add a "Skip to main content" link and accessible mobile menu drawer in `Header.jsx`.
