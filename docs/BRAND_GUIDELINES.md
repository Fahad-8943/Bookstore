# FOLIO — Brand Guidelines

> **Discover stories. Find your next chapter.**

This document defines the FOLIO brand identity for the redesign of the existing
bookstore application. It describes intent and direction only — it does not
describe code that exists today. For implementation details, see
`docs/DESIGN_SYSTEM.md`. For what is currently built, see
`docs/PROJECT_ARCHITECTURE.md`.

---

## 1. Brand at a glance

| Item | Value |
| --- | --- |
| Name | FOLIO |
| Tagline | Discover stories. Find your next chapter. |
| Visual personality | Premium Editorial |
| Category | Peer-to-peer marketplace for second-hand and pre-loved books |
| Primary audience | Thoughtful readers buying and reselling books they care about |
| Emotional target | Warm, literary, considered, quietly confident |

**The name.** A folio is a leaf of paper, a page, a gathered set of pages — a
physical object made of stories. The identity should feel like it belongs to a
well-made book: substantial paper, generous margins, a considered colophon.

**The tagline.** "Discover stories" is the browsing promise; "Find your next
chapter" is the personal, forward-looking promise. It should be used as a single
line, never broken into two sentences, and never abbreviated.

---

## 2. Brand positioning

FOLIO is a **marketplace with editorial standards**. It is not a discount
bookstore, not a generic e-commerce grid, and not a social network for readers.
The brand promise is curation and care: every listing is a real book from a real
seller, reviewed before it appears.

What this means visually:

- **Books are the heroes.** Covers are treated as art objects, given space,
  light and shadow — not squeezed into uniform thumbnail tiles.
- **Restraint over decoration.** Premium editorial means confident emptiness:
  wide margins, few competing accents, deliberate typography.
- **Craft is visible.** Rules, hairlines, small caps labels, and quiet detail
  (a page edge, a soft paper grain) signal care more than ornament does.
- **Depth is atmospheric, not theatrical.** Layered paper, soft realistic
  shadows and gentle parallax suggest physical books on a table under warm light.

What it must avoid:

- Generic SaaS gradients, glassmorphic card stacks, neon accents, or "AI startup"
  hero sections with floating rounded rectangles.
- Heavy skeuomorphism, glossy 3D bevels, or cartoon illustration.
- Loud promotional badges, countdowns, percentage starbursts.
- Excessive animation: nothing bounces, spins, or follows the cursor.

---

## 3. Color

### 3.1 Core palette

| Token | Name | Hex | Role |
| --- | --- | --- | --- |
| `ivory` | Warm Ivory | `#F7F4ED` | Primary page background; the default surface |
| `ink` | Ink | `#24231F` | Primary text, dark surfaces, primary button fill |
| `terracotta` | Terracotta | `#B96848` | Accent: links, prices, active states, key CTAs |
| `forest` | Forest Green | `#344B3F` | Secondary accent: success, approved, quiet emphasis |
| `paper` | Paper | `#EAE4D8` | Secondary surface: cards, insets, dividers, inputs |

These five are the brand. Everything else is a variation of them or a neutral
derived from Ink.

### 3.2 Usage ratios (approximate, by area)

- Warm Ivory — 55–65% (the page breathes)
- Paper — 15–20% (cards, panels, form fields)
- Ink — 12–18% (text, footer, dark bands)
- Terracotta — up to 8% (one accent per view, ideally)
- Forest Green — up to 5% (status and quiet emphasis)

Terracotta is the loudest voice in the palette. If two Terracotta elements
compete in one viewport, one of them is wrong. Forest Green is the calm
counterpart: use it for "approved", "in your library", "verified", not for
primary actions.

### 3.3 Derived neutrals

Define these as tints of Ink so the neutrals stay warm, never blue-grey:

- Ink at 70% — secondary body text
- Ink at 50% — meta text, captions, placeholders
- Ink at 15% — hairlines, input borders
- Ink at 6% — subtle fills, hover wash
- Paper at 60% — inset panels on Ivory

Pure black (`#000`) and pure white (`#FFF`) are **not** brand colors. Use Ink and
the lightest paper tint instead. This alone removes most of the "generic app"
feel of the current interface, which is built on default greys and saturated
blues.

### 3.4 Semantic colors

Semantic meaning must never rely on color alone (see accessibility in the design
system):

| Meaning | Color | Notes |
| --- | --- | --- |
| Price / emphasis | Terracotta | Prices use tabular figures |
| Pending review | Ink 60% on Paper | Neutral, never red — waiting is not an error |
| Approved | Forest Green | Paired with a checkmark or "Approved" label |
| Sold | Ink 45% on Ink 6% | Desaturated; the book is no longer available |
| Rejected / error | A desaturated brick (`#8E3B2F`-family) | Must be distinguishable from Terracotta; pair with icon + text |
| Success | Forest Green | Payment success, save confirmation |

Introduce the brick error tone as a documented token rather than borrowing
Terracotta, so an error can never be mistaken for a brand accent.

### 3.5 Dark surfaces

Ink is the only dark surface. On Ink: text is Warm Ivory (not pure white),
secondary text is Warm Ivory at 70%, hairlines are Warm Ivory at 18%, and
Terracotta is used sparingly for links. No separate dark theme is in scope.

---

## 4. Typography direction

The identity pairs a **literary serif for voice** with a **quiet sans for
interface**. The current app uses Lato for everything, loaded from Google Fonts;
that monotype voice is what makes it read as a template.

### 4.1 Pairing principle

- **Display / editorial serif** — headlines, page titles, book titles, brand
  wordmark, pull quotes. Should feel like a well-set hardcover: high contrast,
  real italics, tight-but-airy tracking at large sizes.
- **Interface sans** — body copy, labels, buttons, tables, forms, meta. Neutral,
  highly legible at 14–16 px, with a slightly humanist warmth so it sits beside
  the serif without clashing.

Exact families must be chosen and recorded as tokens in
`docs/DESIGN_SYSTEM.md` **before** the first screen is built. Selection criteria:
commercial-use license, self-hostable or Google Fonts availability, variable
weights, and true italics for the serif. Do not introduce a font package
dependency; use `@font-face` with committed files or the existing Google Fonts
`@import`.

### 4.2 Voice of each face

- Serif headings are set in sentence case ("New arrivals", "Your listed books"),
  never all-caps. Reserve all-caps for small sans eyebrow labels only.
- The serif is allowed to be large and dramatic — that is the editorial move.
  A homepage headline can be 56–72 px on desktop.
- The sans never exceeds 20 px. It carries information, not voice.
- Numbers in prices, page counts, ISBNs and dashboard figures should use
  tabular figures so columns align.

### 4.3 Wordmark

FOLIO is set as a wordmark, not an icon-based logo. Set it in the display serif,
uppercase, with generous letter-spacing (roughly `0.14em`–`0.2em`) so it reads as
a masthead. Optional companion: a thin rule above or below, or a small
"Est. FOLIO" style colophon line. Avoid adding a book glyph into the wordmark.

The current implementation loads a remote `logo.png` and sets "BOOKSTORE" in
bold Lato. Both are replaced by the wordmark during Phase 1/2.

---

## 5. Imagery

### 5.1 Photography

- Real books, real light: warm daylight, soft window shadows, paper texture,
  cloth covers, aged edges.
- Shallow depth of field for hero and feature imagery; a clear focal cover.
- Muted, warm grade. Never cool blue-white product lighting, never pure white
  seamless backgrounds.
- Human presence is secondary and candid (hands turning a page, a stack on a
  desk), not posed stock photography with eye contact into the lens.

### 5.2 User-generated book photos

Seller uploads are the product's real imagery and often the weakest visually.
Treat them with care rather than hiding them:

- Present cover images inside a paper mount with a soft, realistic drop shadow
  and a subtle page-edge cue on one side.
- Preserve aspect ratio with `object-fit: cover` on cards and `contain` in the
  photo viewer, as the current book detail page already does.
- Provide an elegant "No cover image" state — a paper-textured placeholder with
  the serif title — rather than a broken tile.

### 5.3 3D and depth elements

Depth supports the editorial story; it must not become the story.

Approved directions:

- **Abstract paper forms** — large, soft-edged sheets or arcs in Ivory/Paper at
  low opacity behind hero content, implying stacked pages.
- **Floating book imagery** — one to three covers lifted off the page with
  layered, realistic shadows (`0 1px 2px`, `0 12px 24px`, `0 32px 64px` at
  falling opacity) and a slight rotation (±3–6°).
- **Light** — a very soft warm radial highlight that implies a lamp off-canvas.
  No lens flares, no glossy reflections, no rainbow gradients.
- **Parallax** — small, slow, input-agnostic depth offsets (10–24 px range) on
  decorative layers only. Content must never move in a way that harms reading or
  causes layout shift.
- **Hover tilt** — at most 2–4° rotation with a shadow that grows to match.
  Never full 3D flipping cards.

Constraints:

- Decorative depth layers are `aria-hidden` and `pointer-events: none`.
- All motion respects `@media (prefers-reduced-motion: reduce)`.
- No 3D libraries in this phase; CSS transforms, gradients, shadows and
  `backdrop-filter` only. Any proposal to add three.js / R3F requires written
  approval recorded in `docs/CHANGELOG.md`.
- Effects must degrade to a clean static composition when motion is disabled.

### 5.4 Iconography and ornament

- Icons stay functional and small (16–20 px), from the installed Font Awesome
  set, drawn in Ink at 60–70% unless they are the only affordance.
- Editorial ornaments — a thin rule, a small caps eyebrow, a page-number-style
  divider, a serif "§" or asterism — are preferred over decorative iconography.
- No emoji in production UI. The current dashboard uses 📚 👥 🧑‍💼 and the
  collection gate uses 🔒; those are replaced with typographic or icon
  treatments.

---

## 6. Visual hierarchy

A FOLIO screen should be readable as a page of a magazine:

1. **Eyebrow** — sans, 11–12 px, uppercase, `0.16em` tracking, Terracotta or Ink
   60%. One per section, optional.
2. **Headline** — display serif, large, sentence case, tight leading
   (`1.05`–`1.15`), balanced line breaks.
3. **Standfirst / dek** — serif or sans at 17–20 px, Ink 70%, max ~60 characters
   per line.
4. **Body** — sans 16 px / 1.65 line height, Ink, max 68 characters per line.
5. **Meta** — sans 12–13 px, Ink 50%, often paired with a hairline.

Rules:

- One dominant element per viewport. If the headline and a CTA and a card grid
  all shout, the hierarchy is broken.
- Whitespace is the primary grouping device; borders are secondary. Current
  screens lean heavily on `border + shadow` cards with equal weight everywhere —
  the redesign should replace most card borders with space and one hairline.
- Vertical rhythm comes from a single spacing scale (see design system). No
  ad-hoc `mt-7`/`mb-3` mixtures.
- Alignment: an editorial grid with a strong left edge. Centered layouts are
  reserved for hero statements and empty states, not for whole pages.

---

## 7. Tone of voice

**Voice:** a knowledgeable bookseller. Warm, precise, unhurried, never salesy.

**Do**

- "Discover stories. Find your next chapter."
- "New arrivals" / "From our shelves"
- "Listed for review" / "Approved" / "In your library"
- "Every book here has a previous reader."
- Specific, human error copy: "We couldn't load your listed books. Check your
  connection and try again."

**Don't**

- "Shop now!", "Don't miss out!", "HOT DEAL", "Buy 1 get 1".
- Hype punctuation (!!), emoji, stacked exclamation marks.
- Vague filler: "Lorem ipsum" in shipping UI (it appears today in the footer,
  contact page and testimonials and must be replaced with real or clearly
  placeholder-approved copy).
- Technical leakage: "409", "Unauthorized", "invalid Email ...Please Register"
  (current API strings) shown raw to users.

Copy mechanics: sentence case for headings and buttons; title case is not used;
numbers as numerals; currency as `₹1,299` with tabular figures; dates spelled out
("7 December 2026").

---

## 8. Brand consistency rules

1. **One accent per view.** Terracotta is the accent; Forest Green is status.
2. **No legacy palette survivors.** Screens are considered done only when no
   `blue-900`, `indigo-600`, `emerald-*`, `slate-*` utility remains in a
   redesigned component. Map them to FOLIO tokens.
3. **Consistent elevation.** Three shadow levels maximum, all warm-tinted from
   Ink, never pure black. Every card uses the same level for the same purpose.
4. **Consistent radius.** Paper is nearly square. Editorial premium means small
   radii (2–8 px) and occasional pill radii for tags/inputs only. The current
   mix of `rounded-sm`, `rounded-2xl`, `rounded-full` and default radii is
   collapsed into the token set.
5. **Consistent type roles.** Never style an `<h2>` as body or invent a new
   heading size for one page. All sizes come from the scale.
6. **Consistent voice.** Buttons use the same verb pattern ("Add book", "Save
   changes", "Buy ₹499"), not a mix of "Submit", "Add Book", "Go".
7. **Logo and tagline placement.** Wordmark top-left in the header; tagline in
   the homepage hero and the footer colophon. Not repeated in every section.
8. **Status language is fixed.** `pending` → "Listed for review"; `approved` →
   "Approved"; `sold` → "Sold"; `rejected` → "Not approved". These map directly
   to the backend enum and must not be renamed in data or logic.

---

## 9. Brand checklist before shipping a screen

- [ ] Palette comes only from the tokens; no leftover blue/indigo/slate accents.
- [ ] Display serif used for voice, sans for interface, sizes from the scale.
- [ ] Exactly one dominant element; hierarchy reads top-down.
- [ ] Terracotta used at most once per viewport as an accent.
- [ ] Depth is subtle, decorative, `aria-hidden`, and motion-safe.
- [ ] No pure black/white; no emoji; no invented marketing claims.
- [ ] Copy follows the bookseller voice; status words match the defined set.
- [ ] Narrow (375 px) and desktop (1440 px) both feel intentional.
- [ ] `prefers-reduced-motion` path is composed, not collapsed.
