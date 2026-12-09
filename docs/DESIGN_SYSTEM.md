# FOLIO — Design System

Status: **Implemented in Phase 1** for tokens, typography, buttons, fields, book
cards, header, footer and preloader. Page-by-page adoption is in progress
(`docs/REDESIGN_PLAN.md`); sections that are still specification-only are marked
as such.

This document specifies the UI system the FOLIO redesign will build against. It
deliberately separates three things:

1. **Existing** — what is implemented in `bookstore-app/src` today, verified from
   source.
2. **Proposed** — new tokens and components specified here, not yet built.
3. **Adopted** — components that already exist and are kept (restyled, same
   responsibilities).

Nothing in this document is implemented yet. Where a component is described as
proposed, **no such component exists in the repository**.

---

## 0. What exists today (baseline)

Verified inventory. This is the entire reusable surface of the frontend.

| Name | File | Kind | Notes |
| --- | --- | --- | --- |
| `UserHeader` | `src/user/components/UserHeader.jsx` | Implemented, reusable | Logo + wordmark, social icons, profile dropdown, black nav bar, mobile hamburger. Used on every user-facing page. |
| `Footer` | `src/components/Footer.jsx` | Implemented, global | 3-column dark band (About / Newsletter / Social) + copyright bar. Rendered once in `App.jsx` for **all** routes. |
| `Preloader` | `src/components/Preloader.jsx` | Implemented, ad hoc | Full-height remote GIF. Shown for 5 s on `/` and `/admin-dashboard` by `App.jsx` state. |
| `AdminHeader` | `src/admin/components/AdminHeader.jsx` | Implemented | Logo, socials, logout, plus a `<marquee>` welcome strip. |
| `Sidebar` | `src/admin/components/Sidebar.jsx` | Implemented | Avatar, username, three nav links, `bg-blue-300` panel. |
| `EditProfile` | `src/user/components/EditProfile.jsx` | Implemented modal, restyled (Phase 5) | Dialog with avatar upload, username, password + confirm, bio, error/alert states; Escape, focus trap, scroll lock and focus restore. |
| `Pnf` | `src/pages/Pnf.jsx` + `Pnf.css` | Implemented page | Illustrated 404 with layered CSS "books", warm palette, reduced-motion support. |
| Payment result cards | `src/user/pages/PaymentSuccess.jsx`, `PaymentFail.jsx` + `App.css` | Implemented inline | Card + animated icon; keyframes in `App.css` with reduced-motion override. |
| Book card | `src/components/BookCard.jsx` | **Implemented (Phases 2–3)** | Used by the homepage and the collection. `Resource.jsx` still holds its own inline card markup until Phase 7. |
| Tabs | `Profile.jsx` (implemented), `Resource.jsx` (still inline) | **Implemented pattern, no component** | `Profile` now uses `role="tablist"`/`role="tab"` with roving `tabIndex` and Arrow/Home/End keys; `Resource` still has inline tab markup. |
| Status chip | `src/index.css` `.folio-chip` | **Implemented (Phase 5)** | Shared by the book detail page and the profile lists: neutral base, `--available`/`--approved`, `--sold`/`--rejected`. |
| Form fields | inline everywhere | **Not a component** | Tailwind classes repeated per input. |
| Buttons | inline everywhere | **Not a component** | No variants, no shared focus treatment. |

**Phase 1 changed this baseline.** `src/index.css` now declares the FOLIO tokens
and a shared primitive layer (`.folio-container`, `.folio-h1`/`.folio-h2`/
`.folio-dek`, `.eyebrow`, `.btn` variants, `.field`, `.folio-link`, header, footer,
book cover and preloader classes), and `BookCard.jsx` exists as a React component.
There is still **no** button/input/badge/modal React primitive and **no component
library**: buttons and fields are tokenized CSS classes, which is a deliberate
choice so that un-migrated pages can adopt them without a JS refactor.

Everything not yet migrated (Contact, payments, admin)
still uses inline utilities with the legacy palettes (`blue-900`,
`indigo-600`, `emerald-*`, `slate-*`, `gray-*`). `App.css` and `Pnf.css` remain.

There is also **no cart, wishlist, checkout, or account-settings UI** to style —
those flows do not exist in the current application.

---

## 1. Token foundation

Tailwind CSS v4 is configured CSS-first (`@import "tailwindcss"`), so tokens are
declared in `src/index.css` with `@theme` and consumed as utilities/variables.
Implemented in Phase 1. Token names (all live in `src/index.css`):

```css
@theme {
  /* brand color */
  --color-ivory: #F7F4ED;      /* page */
  --color-canvas: #FBF8F1;     /* card + input surface (added in Phase 1) */
  --color-ink: #24231F;
  --color-terracotta: #B96848;
  --color-forest: #344B3F;
  --color-paper: #EAE4D8;

  /* derived neutrals (warm tints of ink) */
  --color-ink-70: #5C5A53;
  --color-ink-50: #84817A;
  --color-ink-15: #D6D2C8;
  --color-ink-06: #EDEAE2;
  --color-ink-03: #F2EFE8;

  /* semantic */
  --color-brick: #8E3B2F;      /* error — distinct from terracotta */
  --color-forest-soft: #DDE5DF; /* approved wash */
  --color-terracotta-ink: #96503A; /* accessible text/link variant (~5.4:1 on ivory) */

  /* type */
  --font-display: "DM Serif Display", Georgia, "Times New Roman", serif;
  --font-sans: "DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;

  /* radius */
  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 10px;
  --radius-pill: 999px;

  /* elevation (warm, ink-tinted, never pure black) */
  --shadow-card: 0 1px 2px rgb(36 35 31 / 6%), 0 8px 18px -10px rgb(36 35 31 / 12%);
  --shadow-lift: 0 2px 6px rgb(36 35 31 / 8%), 0 18px 32px -14px rgb(36 35 31 / 18%);
  --shadow-float: 0 4px 10px rgb(36 35 31 / 8%), 0 36px 60px -20px rgb(36 35 31 / 24%);

  /* motion */
  --ease-editorial: cubic-bezier(0.22, 0.61, 0.36, 1);
}
```

**Do not mass-rewrite every component to tokens in one pass.** Tokens are applied
screen by screen as each phase in the redesign plan is executed.

**Font decision (Phase 1, approved):** **DM Serif Display** for display and
editorial voice, **DM Sans** for interface and body. Both are by Colophon Foundry
and released under the **SIL Open Font License 1.1**, which permits commercial use,
embedding and self-hosting. They are loaded through one Google Fonts `@import` at
the top of `src/index.css` — no font npm package, no build step.

Weights used: DM Serif Display 400 (regular + true italic) only; DM Sans 400–700
(variable). The legacy `Lato` import is retained solely because `pages/Pnf.css`
still references `Luckiest Guy`; `Lato` itself is no longer applied globally.

Global `* { font-family: "Lato" }` was removed in Phase 1. `body` now uses
`--font-sans`, and display faces are applied per role (`.folio-h1`, `.folio-h2`,
wordmark, book titles) rather than to every heading, so un-migrated pages keep
their existing layout while inheriting the new interface face.

---

## 2. Typography hierarchy

Proposed scale. Ratios are tuned for an editorial feel: strong display
discontinuity, then a compact interface rhythm.

| Token | Role | Size (rem / px) | Line height | Weight | Tracking | Face |
| --- | --- | --- | --- | --- | --- | --- |
| `display` | Homepage hero | 3.5rem / 56 (mobile 2.5rem / 40) | 1.05 | 500–600 | -0.02em | display serif |
| `h1` | Page title | 2.5rem / 40 (mobile 2rem / 32) | 1.1 | 500–600 | -0.015em | display serif |
| `h2` | Section heading | 1.875rem / 30 | 1.2 | 500 | -0.01em | display serif |
| `h3` | Card / book title | 1.25rem / 20 | 1.3 | 500 | 0 | display serif |
| `h4` | Sub-heading | 1.0625rem / 17 | 1.4 | 600 | 0 | sans |
| `eyebrow` | Section label | 0.6875rem / 11 | 1.2 | 700 | 0.16em uppercase | sans |
| `body` | Paragraph | 1rem / 16 | 1.65 | 400 | 0 | sans |
| `body-lg` | Standfirst | 1.1875rem / 19 | 1.55 | 400 | 0 | display serif or sans |
| `small` | Secondary text | 0.875rem / 14 | 1.55 | 400 | 0 | sans |
| `meta` | Captions, labels | 0.75rem / 12 | 1.4 | 500 | 0.01em | sans |
| `price` | Prices | 1rem–1.125rem | 1.2 | 600 | 0 | sans, tabular |
| `wordmark` | FOLIO lockup | 1.25rem / 20 | 1 | 500 | 0.18em uppercase | display serif |

Rules:

- Body text never below 14 px; meta never below 12 px.
- Maximum measure: 68 characters for body, 44 for captions.
- Only the display serif may use large negative tracking. Sans tracking stays at
  or above 0.
- Weight range: 400 (body), 500 (display), 600 (UI emphasis), 700 (eyebrow).
  Avoid 900 — it fights the editorial tone. The current app uses `font-bold` and
  `font-black` nearly everywhere, which flattens hierarchy; the new scale earns
  hierarchy through size and family instead.
- Use `text-wrap: balance` on headlines and `pretty` on paragraphs where
  supported, with graceful fallback.

---

## 3. Color usage

Defined in `docs/BRAND_GUIDELINES.md` §3. Implementation mapping:

| Surface | Background | Text | Border/hairline |
| --- | --- | --- | --- |
| Page | `ivory` | `ink` | — |
| Card / panel | paper at 55% or `#FFFDF9` | `ink` | `ink-06` hairline (optional) |
| Inset / input | `paper` | `ink` | `ink-15` |
| Dark band (footer, admin header) | `ink` | `ivory` | `ivory / 18%` |
| Primary button | `ink` | `ivory` | none |
| Accent button / link | `terracotta` | `ivory` | none |
| Status: approved | `forest-soft` | `forest` | none |
| Status: pending | `ink-06` | `ink-70` | none |
| Status: sold | `ink-06` | `ink-50` | none |
| Status: error | `brick / 8%` | `brick` | none |

Discipline:

- Terracotta appears **once** per viewport as the intentional accent.
- Terracotta `#B96848` is a **surface and large-text color first**: it is ~3.7:1
  on Ivory, so small text links and small button labels use
  `terracotta-ink` (`#96503A`, ~5.4:1) instead. See §12.
- Focus rings use `terracotta` at 2 px offset 2 px, or `forest` on dark bands.
- Never signal state with color only; every status carries a label.
- Contrast targets are in §11.

---

## 4. Spacing scale

Proposed 4 px base scale, mapped onto Tailwind's default numeric scale so
utilities stay idiomatic:

| Token | Value | Typical use |
| --- | --- | --- |
| `space-1` | 4 px | Icon/text gap, chip padding-y |
| `space-2` | 8 px | Tight stacks, label→input gap |
| `space-3` | 12 px | Inline groups |
| `space-4` | 16 px | Component padding (compact) |
| `space-5` | 20 px | Card padding on mobile |
| `space-6` | 24 px | Card padding, grid gap |
| `space-8` | 32 px | Block separation |
| `space-10` | 40 px | Card padding on desktop |
| `space-12` | 48 px | Section intro spacing |
| `space-16` | 64 px | Section vertical padding (mobile) |
| `space-24` | 96 px | Section vertical padding (desktop) |
| `space-32` | 128 px | Hero rhythm / major editorial breaks |

Rules:

- Section vertical rhythm is one of `16 / 24 / 32` on desktop and `12 / 16` on
  mobile — not arbitrary values.
- Component-internal spacing comes from `1 / 2 / 3 / 4 / 6`, not `space-8+`.
- No negative margins for layout. Overlaps (e.g. profile avatar over a cover
  band) are deliberate compositions, documented at the component.

---

## 5. Layout conventions

Proposed:

- **Container:** `.folio-container` — `max-width: 78rem` (1248 px), centered,
  gutters `20px` (mobile) / `32px` (tablet) / `48px` (desktop). *Implemented.*
  Narrow editorial container for long-form reading: `max-width: 38rem` via
  `.folio-dek`, or ~68ch per paragraph.
- **Grid:** 12 columns on desktop, 6 on tablet, 4 on mobile. Practical
  prescriptions: book grid `2 / 3 / 4` columns (mobile / tablet / desktop),
  editorial split `7/5` or `6/6` columns.
- **Asymmetry is allowed and encouraged** for hero and feature sections (e.g.
  headline in columns 1–6, floating cover stack in 7–12). Avoid perfectly
  symmetric centered everything.
- **Rules over boxes:** a 1 px `ink-06` hairline or a paper background replaces
  the current "border + shadow + white card" default.
- **Full-bleed dark bands** (`ink`) are used to divide major page regions — e.g.
  footer, editorial quote, admin header — at most once per page.
- **Admin shell:** fixed header + fixed-width sidebar (`240–280px`) + scrolling
  content; sidebar stacks above content below `md`. Current admin pages already
  assume this shell.

Existing constraints to respect: pages are composed per-route with no shared
layout wrapper. `App.jsx` appends a single global `Footer`. A redesign must
either keep that arrangement or introduce a layout component deliberately (and
then exclude auth/admin routes from it).

---

## 6. Buttons

**Existing:** no button component; each button is an inline utility string with
its own padding, radius and hover color (examples: `bg-blue-600 py-2 text-xs`,
`bg-emerald-600 px-5 py-2.5`, `bg-slate-900 px-5 py-3`).

**Implemented (Phase 1) as CSS classes**, not a React component: `.btn` plus
`.btn-primary`, `.btn-accent`, `.btn-outline`, `.btn-ghost` and `.btn-sm`, defined
in `src/index.css` under `@layer components` and following the table below. A
React wrapper is deferred until a page needs runtime variants (icon slots,
loading state) — un-migrated pages can then adopt the classes without a refactor.
Loading and disabled states are specified here and are **not** implemented yet.

| Variant | Default | Hover | Active | Disabled |
| --- | --- | --- | --- | --- |
| `primary` | Ink bg, Ivory text | Ink 85% bg, `shadow-2` | translate-y-px | Ink 30%, no shadow |
| `accent` | Terracotta bg, Ivory text | Terracotta 90%, `shadow-2` | translate-y-px | Terracotta 35% |
| `secondary` | Transparent, `ink-15` border, Ink text | `ink-06` bg | `ink-15` bg | 40% opacity |
| `ghost` | Transparent | `ink-06` bg | `ink-15` bg | 40% opacity |
| `danger` | Transparent, `brick` border/text | `brick/8%` bg | `brick/15%` bg | 40% opacity |
| `onDark` | Ivory bg, Ink text | Ivory 90% | — | 35% opacity |

Sizes: `sm` (32 px h, 13 px text, `px-3`), `md` (40–44 px h, 14 px text,
`px-5`), `lg` (48–52 px h, 15 px text, `px-6`). Icon-only: 36/40/44 px square,
`aria-label` mandatory.

Shared rules:

- Radius `md` (6 px) for buttons; `pill` only for tags, filters and search.
- No gradients, no glow, no multi-layer bevels.
- Primary actions are Ink, not the accent color (accent is reserved for the one
  most important action of a page, such as "Buy").
- Transition: `background-color, box-shadow, transform` over `--dur-fast`.
  Hover may lift 1 px; press returns to 0.
- Loading state replaces the label with a static "Processing…" (text, not a
  spinner alone) and sets `aria-busy="true"`.
- Focus: visible `terracotta` ring, 2 px, offset 2 px. Never `outline: none`
  without a replacement.

---

## 7. Navigation

### 7.1 Public / user header

**Existing (`UserHeader`):** two stacked bands — a white row with a remote logo,
hardcoded "BOOKSTORE" wordmark, three social icons and either a Login link or an
avatar dropdown; below it a full-width black nav with Home / Books / Contact, and
a hamburger + duplicated account control on mobile.

**Proposed:**

- Single band, Ivory background, 1 px `ink-06` bottom hairline; becomes
  `backdrop-filter: blur(12px)` + Ivory at 85% when scrolled (optional, CSS-only).
- Left: FOLIO wordmark (serif, uppercase, tracked). Center or left-adjacent: Home
  · Books · Contact in sans 14 px, Ink 70%, active item Ink with a 1 px underline
  offset 6 px. Right: search affordance (if added later), account control.
- Remove the duplicated mobile account control; one account control in the bar.
- Drop the social icons from the header (they belong in the footer). This is a
  presentation decision to confirm — see `docs/REDESIGN_PLAN.md` open items.
- Profile dropdown: Paper panel, `shadow-2`, `radius-lg`, 1 px hairline, items
  with `ink-06` hover, destructive "Log out" in `brick`. Keep
  `role="menu"`/`menuitem`, `aria-expanded`, `aria-haspopup`.
- Mobile: hamburger opens a Paper sheet below the bar with the same links, 44 px
  minimum row height. `aria-expanded` on the toggle is required (missing today).

### 7.2 Footer

**Existing:** dark grey 3-column band with lorem ipsum, a non-functional
newsletter input, social icons, and a copyright line. Rendered globally.

**Proposed:** Ink band, editorial 4-column grid: FOLIO wordmark + tagline
colophon; "Browse" links; "Account" links; contact/colophon. Replace lorem ipsum
with approved brand copy. **The newsletter input has no handler today** — it must
either be removed or clearly marked as non-functional; do not wire it to a new
service without approval.

### 7.3 Admin navigation

**Existing:** `AdminHeader` with logo + socials + logout and a `<marquee>`
welcome strip; `Sidebar` with a `bg-blue-300` panel, oversized avatar and three
links.

**Proposed:** Ink header (wordmark, "Admin" eyebrow, logout) — remove the
`<marquee>` (it is a deprecated element and an accessibility problem). Sidebar:
Ivory/Paper panel with a hairline separator, 24 px radius avatar (not 140 px),
sans nav items, active item indicated by Ink text + 2 px Terracotta left rule.
Navigation labels stay "Home / All Books / Settings" mapped to the same routes.

---

## 8. Book cards

**Existing (pre-redesign):** inline duplicate markup in `Home.jsx`, `AllBooks.jsx`
and `Resource.jsx` — a `border + shadow` white box with a fixed-height image
(`h-52.2`/`h-52`, `style={{height:"300px"}}` on the homepage), author in
`text-blue-600`, title, price, and a full-width colored button. `AllBooks` used a
hardcoded alt text ("The Da Vinci Code") for every cover, fixed in Phase 3 by
`BookCard`'s per-book alt.

**Implemented (Phase 2):** `src/components/BookCard.jsx`, used by the homepage.
API: `book` (the API document) and `href` (the existing `/view/:id/book` path,
built by the page so the destination stays in one place). The component resolves
the cover from `CoverImageUrl` and falls back to `uploadBase + uploadImages[0]`,
formats INR with tabular figures, and renders an accessible placeholder when no
cover exists. It displays `discountPrice ?? price` as the effective price with the
original struck through — matching the backend's pricing logic.

The collection adopted this component in Phase 3; `Resource.jsx` still renders its
own inline card and moves here in Phase 7. The `footer`/`action`/`compact` slots below
are still **proposed** — the admin action slot is needed for Phase 7.

Composition:

1. **Cover mount** — Paper background, 3:4 aspect ratio, `object-fit: cover`,
   `radius-sm`, `shadow-2`. On hover the card lifts 2–3 px and the shadow grows
   to `shadow-3`; optional 2° tilt is allowed on the hero variant only.
2. **Eyebrow** — category (if present) in `meta` uppercase, Ink 50%.
3. **Title** — display serif `h3`, 2-line clamp, Ink.
4. **Author** — sans `small`, Ink 70%.
5. **Price row** — current price in `price` token, Tabular figures; original
   price with `line-through` in Ink 50% when `discountPrice` exists. Show the
   cheaper of the two as the effective price, matching the backend's
   `discountPrice ?? price` logic.
6. **Action** — contextual, not baked into the card: "View" on collection,
   "Approve"/status on admin.

Rules:

- Cards carry **no visible border** by default; separation comes from spacing and
  the cover's shadow.
- No fixed pixel heights per breakpoint — the aspect ratio governs.
- Sold books are visually muted but not hidden by the card itself; the collection
  already filters them out before rendering.
- Scarcity of information beats density: category, title, author, price. Do not
  add ratings, badges or counts the API does not provide.
- Entire card is a link target when there is an `href`; the interactive element
  must be the `<a>`, not a nested `<div>` with an `onClick` (current code nests a
  `<button>` inside a `<Link>`).
- Placeholder state: Paper block with the serif title and a hairline frame —
  never a broken image or generic clipart.

---

## 9. Forms and inputs

**Existing:** inline Tailwind fields with inconsistent heights, borders, radii
and focus treatments (`focus:border-blue-500`, `focus:ring-blue-100`,
`focus:ring-indigo-300/40`, `focus:ring-2 focus:ring-blue-300`). Validation
messages are raw `text-yellow-400` divs. Auth uses Formik + Yup; the profile and
book forms use native `required` + manual checks.

**Implemented (Phase 1):** `.field` and `.field-pill` tokenized input styling in
`src/index.css`, used by the homepage search. A React `Field` wrapper (label +
control + hint + error) is **still proposed** and will be introduced when the auth
or profile forms are migrated, since those carry the real validation states.
Existing validation mechanisms stay: Formik + Yup for auth, native `required` plus
manual checks elsewhere. Do not migrate forms to a new validation library.

Specification:

- Height `44px` (`48px` for auth), padding `12px 14px`, `radius-sm` (4 px),
  background Paper, `1px` `ink-15` border, text Ink 16 px.
- Placeholder Ink 50%. Never use placeholder as a label.
- Label above the control, sans `small` 600, Ink, `8px` gap; required marked with
  a text asterisk and `aria-required`.
- Focus: border Ink + `terracotta` 2 px ring at 2 px offset (or a 3 px
  translucent Terracotta ring). Transition `--dur-fast`.
- Error: `brick` border + `brick` message text with an icon and `role="alert"`;
  `aria-invalid` and `aria-describedby` wired. Never color-only.
- Disabled: Paper at 60%, text Ink 40%, `cursor: not-allowed`.
- Textarea: `resize-y`, min 4 rows, 1.65 line height.
- Select: native control styled to match; avoid a custom listbox.
- File input: visually hidden with a styled Paper drop-zone label; show a
  filename/preview and an explicit remove control (the profile book form already
  does this with object URLs — keep that behavior).
- Password fields keep the existing show/hide toggle inside the field, with an
  `aria-label` that changes with state.
- Inline status messaging (e.g. "You already listed a book with this title")
  uses the pending/status treatment, not error red.

Forms are **never** restructured (field order, names, required-ness or submit
payload) — only presented differently.

---

## 10. Responsive breakpoints

Tailwind v4 defaults, already used throughout the app. No custom breakpoints are
introduced; the one hand-written media query is `max-width: 700px` in
`Pnf.css`, which may remain.

| Name | Min width | Layout intent |
| --- | --- | --- |
| base | 0 | 1-column, 20 px gutters, stacked sections, book grid 2-up |
| `sm` | 40rem / 640 px | 2-up grids, inline form actions, larger type step |
| `md` | 48rem / 768 px | 3-up book grid, header nav inline, admin sidebar appears |
| `lg` | 64rem / 1024 px | 4-up book grid, editorial 2-column splits, full page gutters |
| `xl` | 80rem / 1280 px | max container width reached, hero type at full scale |
| `2xl` | 96rem / 1536 px | container stays centered; no further widening |

Rules:

- Design mobile-first: base styles are the narrow layout, complexity added upward.
- Test at 375, 640, 768, 1024, 1440 px.
- Touch targets ≥ 44 × 44 px at all sizes.
- Never allow horizontal scrolling; decorative 3D layers are clipped by an
  `overflow-hidden` ancestor with `pointer-events: none`.
- Long strings (emails, titles, ISBNs) must wrap: `overflow-wrap: anywhere`
  where needed. The current book detail page already uses `wrap-break-word`.
- Fluid type via `clamp()` for hero headlines only; interface text stays on the
  token scale.

---

## 11. Hover states and transitions

| Element | Hover | Active | Notes |
| --- | --- | --- | --- |
| Nav link | Ink 70% → Ink, underline grows in | — | 150 ms |
| Text link | Terracotta underline (2 px offset) | — | underline offset stays stable |
| Primary button | Ink 85% bg, shadow-2, -1 px lift | translate-y 0 | 150 ms |
| Secondary button | `ink-06` wash | `ink-15` wash | 150 ms |
| Book card | lift 2–3 px, shadow 2→3, cover scale 1.02 | — | 220 ms, `--ease-editorial` |
| Cover (hero) | 2–4° tilt + shadow growth | — | decorative only |
| Input | border `ink-15` → `ink-40` | — | focus ring on focus, not hover |
| Profile menu item | `ink-06` background | — | 120 ms |
| Status chip | no hover (not interactive) | — | — |

Motion principles:

- Animate only `transform`, `opacity`, `box-shadow`, `background-color` and
  `color` — never `width`, `height`, `top`/`left` or filters on large areas.
- Durations: 120–150 ms for micro-feedback, 220 ms for cards/panels, 400–650 ms
  for entrance sequences (homepage hero only).
- One entrance animation per section maximum; nothing loops except a very subtle
  ambient drift on decorative hero layers (≤ 8 px, ≥ 6 s).
- Parallax is scroll-linked but small (10–24 px) and applied to decorative layers
  only. No jank: prefer `transform: translate3d` and avoid scroll listeners in
  JavaScript where CSS can do the job.
- `@media (prefers-reduced-motion: reduce)`: remove all transforms, looping
  animation and parallax; keep the final composed static state. `App.css` and
  `Pnf.css` already demonstrate this pattern — follow it.

Performance guardrails:

- No more than 2–3 simultaneously animated layers in a viewport.
- Do not animate `backdrop-filter` or large blurred gradients.
- Images below the fold: `loading="lazy"`; hero images: `fetchpriority="high"`.
- Total decorative CSS should not add measurable layout shift (CLS ~0).

---

## 12. Accessibility requirements

Baseline is WCAG 2.2 AA.

**Contrast**

Measured for the approved palette (WCAG 2.x relative luminance, computed during
this audit and to be re-verified with a tool during Phase 1):

| Pair | Ratio | Verdict |
| --- | --- | --- |
| Ink `#24231F` on Ivory `#F7F4ED` | ~14.3:1 | AAA — primary text |
| Ink on Paper `#EAE4D8` | ~12.4:1 | AAA |
| Forest `#344B3F` on Ivory | ~8.6:1 | AAA — safe for text |
| Brick `#8E3B2F` on Ivory | ~6.8:1 | AA — error text |
| Terracotta `#B96848` on Ivory | ~3.7:1 | **Fails AA for normal text** |
| Ivory on Terracotta `#B96848` | ~3.7:1 | Large text only (≥ 24 px / 19 px bold) |
| Ink on Terracotta `#B96848` | ~3.8:1 | **Also fails AA for normal text** |
| Terracotta-ink `#96503A` on Ivory | ~5.4:1 | AA — small text, links |
| Ivory on Terracotta-ink `#96503A` | ~5.4:1 | AA — accent button labels |

Consequences that must be built in:

- `#B96848` is used for **large text, icons, rules, fills and decorative
  surfaces**, not for small body-size text or small button labels.
- Small text links use `terracotta-ink` `#96503A`.
- Accent buttons use **`terracotta-ink` fill with Ivory text**, or `#B96848` fill
  only at `lg` size with ≥ 19 px semibold labels. Do not put Ink text on
  `#B96848` at small sizes — it is not an improvement over Ivory.
- These values are indicative. Re-measure the exact token pairs with a contrast
  tool in Phase 1 and update this table if a value shifts.

**Semantics and structure**

- One `<h1>` per page; heading levels never skip.
- Landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`. The current pages lack a
  `<main>` in most user screens — add it during each phase.
- Interactive elements are native (`<button>`, `<a>`, `<input>`) — no clickable
  `<div>`/`<p>` tab controls (current profile/admin tabs use `<p onClick>`; they
  must become buttons with `aria-selected`).
- Decorative depth layers, gradients and ornaments: `aria-hidden="true"`,
  `pointer-events: none`.

**Keyboard**

- Visible focus on every interactive element; focus ring never removed.
- Focus order follows visual order; no positive `tabindex`.
- Modals trap focus, close on `Escape`, restore focus to the trigger, and use
  `role="dialog"` + `aria-modal="true"` + `aria-labelledby`. `EditProfile` and the
  book-photo viewer already implement most of this — keep it.
- Mobile menu toggle exposes `aria-expanded` and is keyboard operable.

**Forms**

- Every input has a programmatic label.
- Errors announced (`role="alert"` / `aria-live="polite"` for status).
- Announce async results that change content (payment verification, book added)
  via the existing toasts, which must remain reachable and dismissible.

**Media and motion**

- Meaningful images have descriptive alt text; decorative ones `alt=""`.
  (`Home`/`AllBooks` currently use empty or hardcoded alts, and `Pnf`'s
  illustration is correctly `aria-hidden`.)
- Honor `prefers-reduced-motion` for all animation and parallax.
- Support 200% zoom and 320 px width without loss of content or function.
- Do not convey status by color alone (approved/sold/pending each carry text).

---

## 13. What this document does **not** authorize

- It does not authorize creating cart, wishlist, checkout or account-settings
  screens, because those flows do not exist in the application.
- It does not authorize changes to API calls, auth logic, routes, or anything in
  `bookstore-app-server/`.
- It does not authorize installing component libraries, animation libraries or
  3D libraries. Every dependency requires the approval process in `AGENTS.md` §9.
- It does not authorize adding features the data cannot support (ratings,
  reviews, stock counts, recommendations, real dashboard analytics).

---

## 14. Build order for this system

1. ✅ Tokens in `src/index.css` + font loading (Google Fonts import, no package).
2. ◐ Primitives: `.btn`, `.field`, `.book-cover` classes + `BookCard` shipped.
   `StatusChip`, `Field` wrapper and a `Button` wrapper remain proposed.
3. ✅ Header + Footer restyle (shared, so every user-facing page inherits them).
4. ◐ Page adoption: Home ✅ · Collection ✅ · Details · Auth/Profile · Payments ·
   Admin.
5. ◐ Depth/motion foundation done (CSS hero composition, reduced-motion paths);
   responsive + accessibility pass still pending for Phase 8.

No primitive is introduced before the screen that first needs it is scheduled, so
the system grows from real usage rather than speculation.

---

## 15. Phase 1 implementation record

Delivered in `bookstore-app/src/index.css`:

- `@theme` token set: brand colours, `canvas` surface, ink scale, `terracotta-ink`,
  `forest-soft`, `brick`, DM font families, radii, three warm shadow levels,
  `--ease-editorial`.
- Base layer: body face/colour/background, `::selection`, and a shared
  `:focus-visible` ring for links, buttons and tabbables (inputs use their own
  focus ring).
- Primitives: `.folio-container`, `.folio-h1`, `.folio-h2`, `.folio-dek`,
  `.eyebrow`, `.folio-link`, `.btn`/`-primary`/`-accent`/`-outline`/`-ghost`/`-sm`,
  `.field`/`.field-pill`, `.book-card`/`.book-cover`, header/nav/popover/mobile
  nav, footer, preloader, and reduced-motion overrides for all of them.
- Removed the legacy `* { font-family: "Lato" }` rule (Tailwind preflight already
  provides `box-sizing: border-box`).

**Deliberate deviations from the proposal above, recorded for review:**

| Proposed | Shipped | Why |
| --- | --- |
| `Button` React primitive | `.btn` CSS classes | Let un-migrated pages adopt tokens with zero JS changes; no unused component. |
| `Field` React wrapper | `.field` CSS class | Real validation states live in the auth/profile forms, migrated in Phase 5. |
| `--shadow-1/2/3` | `--shadow-card/lift/float` | Names describe the usage level, not a size index. |
| `--dur-fast/base/slow` | Inline durations per component | Two values (150 ms / 200–280 ms) covered every case; extra tokens were unused. |

**Verification:** `npm run build` passes; `npx eslint` on every touched file exits
0 (the repository's pre-existing lint errors in untouched pages remain); the
emitted CSS contains `--color-ivory`, `--font-display`, `.text-ink-70`,
`.font-display`, `.shadow-card`-driven rules, `.folio-hero`, `.hero-book` and
`.book-cover`.

**Not verified:** contrast of the final rendered combinations against a
measurement tool (values in §12 are computed, not tool-verified), and visual
review in a real browser at each breakpoint — that belongs to Phase 8 and the
user's review.

---

## 16. Phase 2 review record (7 December 2026)

Screenshots at 1440, 1280, 768 and 390 px are kept in `docs/review/`. Four
presentation bugs were found and fixed; the rules below now bind later phases.

**Rule — layered 3D sorts by Z, not `z-index`.** Inside a
`transform-style: preserve-3d` context, stacking is decided by each child's Z
position. Any layer that must appear above a `translateZ()` sibling needs a
larger `translateZ` itself. The hero stage's book group was hidden behind the
front sheet (`translateZ(24px)`) until it was lifted to `translateZ(56px)`.
Do not rely on `z-index` for ordering inside a 3D stage.

**Rule — decorative layers stay clipped and inert.** The hero keeps
`overflow: hidden` on its section and `aria-hidden` on the composition, so a
`translateZ` perspective scale cannot produce horizontal scroll.

**Rule — the hero headline is the only fluid type.** `.folio-h1` is capped at
`4rem`; the hero title overrides it to `clamp(2.5rem, 4.6vw, 3.5rem)` so the
italic second line holds on one line beside the composition at `lg` and above.
The `<em>` carries `text-wrap: balance` for narrow screens. Any future change to
the hero copy must re-check the line count at 1024, 1280 and 1440 px.

**Rule — footer grid.** Four footer blocks pair up as 2×2 from `md` and become
four columns at `lg`. Three columns below `lg` leaves the newsletter alone on a
row with an empty gutter.

**Rule — the preloader owns the viewport.** `App.jsx` always renders `Footer`
outside `Routes`, so `.folio-preloader` uses `min-height: 100dvh` to keep the
colophon below the fold while the 5 s load runs. Timing is unchanged.

**Toast hosts.** `App.jsx` and `Home.jsx` each mount a `ToastContainer`; in
react-toastify v11 a fired toast renders once (one container element, one toast
per call, verified in the browser). No change made — the duplicate mount is
harmless but should be removed to one host when the homepage next changes.

**Fallback fonts verified.** With `fonts.googleapis.com` and `fonts.gstatic.com`
blocked, the page renders on Georgia (display) and system sans, at 1440 px with
no overflow and the same two-line headline.

**Measured in-browser:** `scrollWidth === innerWidth` at 1440, 1280, 768 and
390 px; real `/home-books` data renders four `BookCard`s; `/#` anchor and
`aria-labelledby` relationships intact.

---

## 17. Phase 3 record — collection page (7 December 2026)

The collection is the first screen built **only** from existing primitives: it
added no component, no library and no shared class beyond the moves below.

**Rule — promote a primitive on its second use, in the same change.**
`.folio-section`, `.folio-section__head`, `.folio-book-grid`, `.folio-status-note`,
`.folio-empty` and the `.folio-search*` block were homepage-local in `Home.css`;
the collection reuses all of them, so they moved to `src/index.css` unchanged.
Before this, a page that imported them without importing `Home.css` would have
rendered unstyled.

**Rule — filters are native radios behind pill labels.** Category filtering keeps
its original `name="category"` radio inputs and `onClick` handlers; CSS hides the
input and styles the sibling `.collection-filter__pill`, including
`:checked +` for the active state and `:focus-visible +` for a 2 px terracotta
ring. This keeps arrow-key group navigation and the existing filter semantics with
no JavaScript change. On `lg` the group turns into a vertical rail; below it, the
pills wrap.

**Rule — rail options describe the shelf, not the selection.** The category list
is derived at render from the last fetched set (`dummyBooks`), never from the
category-narrowed `allBooks`, and only from listings the grid would show — one
shared `isAvailable` predicate for both. A category that exists only on sold or
pending listings gets no pill, so no filter can narrow the shelf to something the
reader cannot see, and the options do not change when one is checked.

**Rule — the grid is the page's rhythm.** With a filter rail the grid no longer
has the homepage's full width, but the shared 2/3/4 column rule still holds; at
1440 px the four-column grid leaves a 13.5 rem rail plus a 3.5 rem gutter in the
container. Do not add a fifth column without re-checking card titles.

**Rule — counts are derived, never invented.** The toolbar count is
`visibleBooks.length` after the sold/pending filter, pluralised; it is empty while
loading and after a failed request, so it never states a number the page cannot
back.

**Measured in-browser:** five cards from a seven-document payload (one sold and
one pending hidden), five categories, keyboard tab order
wordmark → nav → account → search → submit → radio group, `scrollWidth <=
innerWidth` at 1440, 1280, 768 and 390 px, and the real-backend 401 panel
replacing the grid rather than leaving it blank.

The rail measurement above predates the 8 December 2026 fix: with the same
payload the sold-only and pending-only categories no longer appear as pills.

---

## 18. Phase 4 record — book details (8 December 2026)

The detail page is the second screen built only from existing primitives: no new
component and no dependency, and its composition lives in `ViewBook.css`.

**Rule — the mount shows the whole cover; the card crops it.** `.detail-mount`
puts the image on a Paper plinth with a page-edge gradient and `shadow-float`; the
frame is `aspect-ratio: 2 / 3` with `object-fit: contain`, because enlarging a
cropped 3/4 thumbnail would hide the artwork. The card's hover lift belongs to the
card, so the mount defines its own ≤1.5° tilt, removed under reduced motion.

**Rule — status is presented, never enforced.** Chips read the returned `status`
(Available / Pending / Rejected / Sold). Only `sold` disables the Buy button,
because only `sold` is refused by the payment endpoint; a pending listing keeps
the purchase behaviour it already had, and a refusal is explained from the status
the API actually returns rather than predicted in the UI.

**Rule — the dialog owns keyboard and scroll.** While the photo dialog is open it
moves focus to its close control, keeps Tab inside, closes on Escape or a backdrop
click, locks `body` overflow, and returns focus to the trigger. Any future modal on
this page follows the same contract.

**Rule — price pairs come from one source.** The effective price is
`discountPrice ?? price` everywhere (label and Buy button) and the struck original
appears only when the two differ. Both use `en-IN`/INR with 0–2 fraction digits so
the detail and the cards read the same (`₹517`, not `₹517.00`).

**Measured in-browser (stub payloads):** 1440 px hero at 5/7 with a sticky cover
(409 × 601 px), 768 px at 0.85/1.15, 390 px single column with 44 px tap targets;
`scrollWidth <= innerWidth` at all three; the skeleton, not-found and failure
panels replace the hero rather than leaving a blank page.

**Rule — the status vocabulary is the model's.** Chips use exactly `pending`,
`approved`, `rejected` and `sold` from the `booksModel` enum. `rejected` is a
supported model value (and `Profile` already renders it), so presenting it
introduces no new status and no new business rule.

---

## 19. Phase 5 record — authentication and profile (8 December 2026)

The auth screens, the profile page and the edit-profile modal are composed from
the existing primitives (`.field`, `.btn*`, `.eyebrow`, `.folio-h2`, `.book-cover`,
`.folio-chip`). New files: `pages/Auth.css`, `user/pages/Profile.css`,
`user/components/EditProfile.css`. No component was extracted and no dependency
added.

**Rule — the status chip is shared, the tone set is closed.** `.folio-chip` lives in
`index.css` with `--available`/`--approved` (Forest on `forest-soft`),
`--sold`/`--rejected` (brick on `ink-06` with a brick hairline) and a neutral base
for `pending`. The book detail page and the profile list both consume it, so the
same listing cannot be two colours on two screens. Adding a tone is a design-system
change, not a page change.

**Rule — the auth screen is a spread, not a card on a photo.** At ≥64 rem the page
is two columns: an atmosphere panel (the existing `background.jpg` under a
Forest→Ink wash, wordmark top, tagline bottom) and a centred 26 rem form card on
Ivory. Below 64 rem the panel becomes a ~10.5 rem band and the form takes the full
width. The Google widget is a fixed 320 px control, so the grid items carry
`min-width: 0` and the card gutters tighten under 30 rem — otherwise the button
sizes the column and the page scrolls sideways on a phone.

**Rule — the modal owns keyboard and scroll, everywhere.** `EditProfile` follows the
same contract as the book-photo dialog: focus moves into the first field, Tab
cycles inside the panel, Escape and a backdrop `onMouseDown` close it, `body`
overflow is locked and the trigger regains focus. Any later modal reuses this
contract rather than inventing one.

**Rule — tabs are tabs.** The profile's three sections are a `role="tablist"` with
`role="tab"` buttons, `aria-selected`, `aria-controls`, a roving `tabIndex` and
Arrow/Home/End handling; panels are `role="tabpanel"` labelled by their tab. The
underlying state is still the three booleans that shipped, so which panel shows,
and that Sell Book is the default, did not change.

**Rule — derived UI state stays derived.** `isGeneratingAbstract` is computed from
the typed title and the last title whose request settled, instead of being written
synchronously inside the debounce effect. The effect now only talks to the API and
writes state in its callbacks, which is what the hooks lint requires; the
placeholder still flips to “Generating abstract...” and back.

**Measured in-browser (stub payloads, no database writes):** 1440 px spread with a
727 px panel and a 416 px card; 768 px band + centred card; 390 px single column
with `scrollWidth == innerWidth`; profile identity at 1440/768/390 with the name
always on Ivory; all three tabs visible at 390 px without scrolling the strip;
44 px on every button, tab, toggle, delete action and close control.
