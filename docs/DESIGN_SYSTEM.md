# UI/UX Design System — MentorsPath

**Target Product:** MentorsPath Home Tuition Marketplace (`https://mentorspath.studymats.com`)  
**Design Identity:** Warm Academic Notebook / Editorial Trust — clean, minimal, mobile-first Indian education marketplace (preserving MentorsPath's established `#EDF2F6` ruled-paper, `#1D2B45` deep ink, `#C23B32` vermilion accent, `#E3A63D` marigold, and `Fraunces` + `Inter` + `IBM Plex Mono` typography while fixing contrast, layout, and form bugs).

---

## 1. Colour Palette (WCAG 2.1 AA Compliant)

| Token | Hex | Usage | Contrast Check |
|---|---|---|---|
| `--paper` | `#F4F7FA` | Page canvas background | Light base |
| `--paper-deep` | `#E6EDF4` | Subtle card recesses, table headers, tag backgrounds | Subtle separation |
| `--card` | `#FFFFFF` | Elevated surfaces, forms, cards | High contrast base |
| `--rule` | `#C7D5E2` | 1px borders, dividers, notebook ruling | Crisp boundaries |
| `--ink` | `#1D2B45` | Headings, primary copy, active nav | ~13.8:1 on `#FFFFFF` |
| `--ink-soft` | `#43506A` | Body paragraphs, descriptions, labels | ~8.1:1 on `#FFFFFF` (AA+) |
| `--ink-muted` | `#5B6982` | Captions, metadata, placeholders, table headers (replaces old low-contrast `--ink-faint: #8493A8`) | ~5.4:1 on `#FFFFFF`, ~5.0:1 on `#F4F7FA` (passes AA 4.5:1) |
| `--red` | `#B83229` | Primary CTAs, active accents, focus rings (darkened slightly from `#C23B32` for white-text AA compliance) | ~5.2:1 with `#FFFFFF` text |
| `--red-dark` | `#8F241D` | Primary button shadow/hover, error text | ~7.4:1 on `#FFFFFF` |
| `--red-soft` | `#FBE7E5` | Error banner background, active mobile nav tint | Paired with `--red-dark` |
| `--green` | `#236B46` | Verified badge, success states, active pills | ~6.4:1 on `#FFFFFF` |
| `--green-soft` | `#E7F1EC` | Success alert / verified badge background | Paired with `--green` |
| `--marigold` | `#E3A63D` | Highlight tags, warm accents (always paired with `#3B2805` dark text) | ~8.6:1 with `#3B2805` |
| `--amber-soft` | `#FDF1DE` | Pending/paused status pills | Paired with `#7A4E00` |

---

## 2. Typography

Loaded via `next/font/google` (zero render-blocking external CSS):
- **Display / Headings (`--font-serif`):** `Fraunces` (weights `500`, `600`, `700`)
- **UI & Body (`--font-sans`):** `Inter` (weights `400`, `500`, `600`, `700`, `800`)
- **Metadata / Badges / IDs (`--font-mono`):** `IBM Plex Mono` (weights `400`, `500`, `600`)

### Type Scale
| Element | Mobile | Desktop | Line Height | Weight |
|---|---|---|---|---|
| `h1` (Hero / Page Title) | `30px` | `46px` (landing) / `32px` (inner) | `1.12` | `600–700` |
| `h2` (Section Heading) | `24px` | `32px` | `1.18` | `600` |
| `h3` (Card / Module Title) | `18px` | `20px` | `1.28` | `600` |
| `h4` (Subheading) | `16px` | `17px` | `1.35` | `600–700` |
| Body / Paragraph | `15px` | `16px` | `1.65` | `400` |
| Secondary / Helper | `13.5px` | `14px` | `1.5` | `400–500` |
| Eyebrow / Tag | `11.5px` | `12px` | `1.2` | `600` (`uppercase`, `0.08em`) |

---

## 3. Spacing, Radii & Elevation

- **Spacing Scale (4px base):** `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `56`, `72` px.
- **Container (`--wrap`):** `max-width: 1180px`, horizontal padding `16px` (mobile) / `24px` (desktop). Narrow reading/dashboard shell: `760px`–`960px`.
- **Border Radius:**
  - Inputs / selects: `10px`
  - Standard cards: `14px`
  - Feature cards / panels: `18px`
  - Pills / primary buttons: `999px`
- **Shadows:**
  - `--shadow-sm`: `0 1px 2px rgba(29, 43, 69, 0.06), 0 4px 12px rgba(29, 43, 69, 0.05)`
  - `--shadow-md`: `0 4px 10px rgba(29, 43, 69, 0.07), 0 14px 32px rgba(29, 43, 69, 0.09)`

---

## 4. Core Components & Form Controls

### 4.1 Buttons
- `.btn-primary`: Vermilion (`--red`) fill, `#FFFFFF` text, `min-height: 44px` touch target, clear `:focus-visible` ring.
- `.btn-secondary` / `.btn-ink`: Deep Ink (`--ink`) fill, `#FFFFFF` text (for secondary high-priority CTAs like "Become a Tutor").
- `.btn-ghost`: Transparent fill, `1.5px solid var(--rule)`, `--ink` text.
- `.btn-sm`: `min-height: 36px`, `padding: 8px 14px`, `font-size: 13.5px`.
- Disabled state: `opacity: 0.6`, `cursor: not-allowed`.

### 4.2 Form Controls (Fixing Previous Bug)
- Text inputs, selects, and textareas inside `.field`:
  `input:not([type="checkbox"]):not([type="radio"]), select, textarea { width: 100%; min-height: 44px; padding: 10px 14px; border: 1.5px solid var(--rule); border-radius: 10px; font-size: 15px; }`
- Checkboxes & radios: `width: 18px; height: 18px; accent-color: var(--red); flex-shrink: 0;` wrapped in pill/chip labels with `min-height: 38px` touch targets.
- Inline error & helper text (`aria-describedby`), clear required indicators.

### 4.3 Cards & Badges
- **Tutor Card:** Name, Verified badge (rendered **strictly** when `verificationStatus === "verified"`), Headline, Qualification + Years Exp, Subject & Fee tags, Classes, Modes, Rohini Sectors/City, Availability, short Bio, primary CTA ("Request / Show Interest" or "Sign up to Connect").
- **Requirement / Opportunity Card:** Class & Subject title, Board + Tuition Type pills, Mode + Locality/City, Preferred Days/Timing, Budget/hr, truncated safe description, Action slot.
- **Status Pills:**
  - `active` / `verified` / `converted` -> green (`--green-soft` / `--green`)
  - `pending` / `submitted` / `new` / `contacted` -> amber (`--amber-soft` / `#7A4E00`)
  - `rejected` / `suspended` / `closed` -> red or muted neutral

### 4.4 Navigation & Layout Architecture
- **Skip Link:** Visually hidden until focused (`Skip to main content`).
- **Sticky Header (`Header.jsx`):**
  - Brand mark (`MP MentorsPath`)
  - Desktop nav: `Find Tutors`, `Home Tuition Rohini`, `Post Requirement`, `Become a Tutor`, `How It Works`, `Blog`
  - Auth-aware actions: `Log in` / `Sign up` (logged out) OR `Dashboard` / `Notifications` / `Log out` (logged in)
  - Accessible mobile menu drawer (`aria-expanded`, `aria-controls`, Escape-to-close) on `< 900px`.
- **Mobile Bottom Bar (`BottomNav.jsx`):**
  - Properly styled 4-item bar on mobile (`Home`, `Tutors`, `Post Need` raised/highlighted CTA, `Account/Menu`) with `env(safe-area-inset-bottom)` padding.
- **Dashboard Layout (Student / Teacher / Admin):**
  - Responsive horizontal/sidebar sub-navigation, KPI summary strip, filterable lists/tables inside `.table-scroll` (`overflow-x: auto`), and explicit empty/loading/error/success states.

---

## 5. Responsive Breakpoints

| Breakpoint | Width | Layout Rules |
|---|---|---|
| Mobile | `360px – 599px` | Single-column stack, drawer nav + bottom bar, full-width CTAs |
| Tablet | `600px – 899px` | 2-column card grids, compact filters, drawer nav |
| Laptop | `900px – 1199px` | Desktop header links, 2–3 column grids, admin split/tabbed layout |
| Desktop | `1200px+` | `1180px` max-width centered container, full multi-column hero & directory |

---

## 6. UI States Standard

Every asynchronous form, search, and dashboard module must render explicit states:
1. **Loading:** Disabled submit button with clear label (`"Saving..."`) or skeleton/status text (`role="status"`).
2. **Empty:** Framed `.empty-card` with clear next-step CTA (never a blank screen).
3. **Error:** High-contrast `.form-msg.err` (`role="alert"`) with actionable recovery guidance; never leaks stack traces.
4. **Success:** `.form-msg.ok` (`role="status"`) or confirmation card showing generated Lead ID (`MP-...`) and next steps.
