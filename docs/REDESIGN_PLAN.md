# FOLIO — Redesign Plan

Scope: **frontend UI/UX only.** The backend (`bookstore-app-server/`) is frozen
and every existing user flow must behave exactly as it does today. See
`AGENTS.md` §4, §7 and `docs/PROJECT_ARCHITECTURE.md` for the contracts that must
survive.

Status values: **Not Started** · **In Progress** · **Blocked** · **Completed**

Last updated: 8 December 2026.

---

## Status dashboard

| Phase | Name | Status | Notes |
| --- | --- | --- | --- |
| 0 | Audit and documentation | **Completed** | Repository audited, six docs written, no app code touched |
| 1 | Brand identity and design system | **Completed** | Tokens, DM Serif Display/DM Sans, button/field/card primitives shipped |
| 2 | Homepage redesign | **Completed** | Hero, new arrivals, editorial block, how-it-works; build verified |
| 3 | Book collection and search | **Completed** | Approved 8 December 2026 after the category-rail fix |
| 4 | Book details | **Completed** | Editorial detail page; approved decisions applied |
| 5 | Authentication and user profile | **Completed** | 8 December 2026 — awaiting review |
| 6 | Payment results (no cart) | **Not Started** | Business model confirmed: single-book purchase, no cart or wishlist |
| 7 | Admin dashboard | **Not Started** | — |
| 8 | Responsive testing and quality assurance | **Not Started** | Needs Phases 2–7 complete |

---

## Phase 0 — Audit and documentation

**Status: Completed**

Delivered:

- Full read-through of the frontend (22 source files) and backend (9 source
  files), producing `docs/PROJECT_ARCHITECTURE.md`.
- `AGENTS.md` with scope, conventions and guardrails.
- `docs/BRAND_GUIDELINES.md`, `docs/DESIGN_SYSTEM.md` (proposed system),
  this roadmap, and `docs/CHANGELOG.md`.
- No application source file was created, deleted or modified.

Exit criteria (met): architecture facts verified from source, all six documents
present, backend untouched, no packages installed.

---

## Phase 1 — Brand identity and design system

**Status: Completed** (7 December 2026)

Delivered in `bookstore-app/src/index.css`: the `@theme` token set, DM Sans /
DM Serif Display typography, and primitives — `.folio-container`, type roles,
`.eyebrow`, `.folio-link`, `.btn` variants, `.field`, `.book-cover`, header, nav,
popover, footer and preloader, each with reduced-motion overrides. The legacy
global `Lato` rule was removed. Full record and deliberate deviations:
`docs/DESIGN_SYSTEM.md` §15.

### 1.1 Brand foundation — completed in documentation

- [x] Palette defined: Warm Ivory `#F7F4ED`, Ink `#24231F`, Terracotta `#B96848`,
      Forest Green `#344B3F`, Paper `#EAE4D8`.
- [x] Typography direction and voice defined.
- [x] Imagery direction incl. 3D/depth constraints.

### 1.2 Token implementation — not started

- [ ] Choose and record the display serif and interface sans (license, variable
      weights, italics). **Decision required before code.**
- [ ] Measure contrast for the risky pairings (Terracotta on Ivory, Ivory on
      Terracotta, Brick on Ivory) and record final accessible values.
- [ ] Add `@theme` tokens to `src/index.css` (colors, radii, shadows, motion,
      font families) per `docs/DESIGN_SYSTEM.md` §1.
- [ ] Replace the global `* { font-family: "Lato" }` rule with role-based font
      assignment; keep existing display fonts only where a page still needs them
      (`Pnf.css`).
- [ ] Load the chosen faces (Google Fonts `@import` or self-hosted `@font-face`
      in `public/`). **No font npm packages.**
- [ ] Verify `npm run lint` and `npm run build` still pass.

### 1.3 Primitives — not started

Build only what Phase 2 immediately needs, then grow:

- [ ] `Button` (variants/sizes/states per design system §6)
- [ ] `Field` + input/textarea/select styling (§9)
- [ ] `BookCard` (§8)
- [ ] `StatusChip` (pending / approved / sold / rejected)
- [ ] `Container` / section rhythm helpers

### 1.4 Depth and motion foundation — not started

- [ ] CSS-only depth layer recipe (paper forms, warm radial light, 3-level warm
      shadow scale).
- [ ] Reduced-motion baseline utility applied to every new animated class.
- [ ] Confirm no 3D/animation library is required; if one is proposed, follow the
      approval process in `AGENTS.md` §9 **before** installing.

**Exit criteria:** tokens and primitives exist and are used by at least one real
screen; build, lint and reduced-motion paths verified; no backend or API change.

---

## Phase 2 — Homepage redesign

**Status: Completed and reviewed** (7 December 2026) · Depended on Phase 1

Route: `/` → `src/user/pages/Home.jsx` (+ `UserHeader`, `Footer`, `Preloader`).

### Delivered

- **Files changed:** `src/user/pages/Home.jsx`, new `src/user/pages/Home.css`,
  new `src/components/BookCard.jsx`, `src/user/components/UserHeader.jsx`,
  `src/components/Footer.jsx`, `src/components/Preloader.jsx`, `src/index.css`,
  `index.html` (title/description only).
- **Hero:** FOLIO lockup, tagline headline with italic second line, working
  search (unchanged `handleSearch` toasts + `/login` redirect + `/all-books`
  navigation), and a CSS-only 3D composition of layered paper sheets, three
  floating books, a warm light source and a contact shadow. Decorative layers are
  `aria-hidden`, hover tilt is gated to `(hover: hover)`, scroll parallax is gated
  behind `@supports (animation-timeline: scroll())` and `no-preference`.
- **New arrivals:** real `homeBooks` from `/home-books` via the new `BookCard`
  (no dummy data); loading status and a branded empty state; `Explore more` →
  `/all-books`. Removed the `Author` placeholder label and the `console.log`.
- **Editorial block:** `Every book has a previous reader.` with the genuine
  `about.jpg` photo in a layered paper frame (offset plate + warm shadow).
- **How it works:** three factual steps describing listing → admin review →
  single-book Stripe purchase. Replaced the lorem-ipsum testimonial.
- **Header/Footer:** FOLIO wordmark replaces the hotlinked remote logo; sticky
  editorial bar; mobile menu gains `aria-expanded`/`aria-controls` and closes on
  navigation; footer becomes a colophon with real destinations. Newsletter field
  and social glyphs kept as-is pending a decision (they have no handlers).
- **Preloader:** remote Dribbble GIF replaced by a CSS wordmark and progress
  rule. **Timing (5 s in `App.jsx`) was not changed** — see open items.

### Verification

- `npm run build` → exit 0 (681 modules; single 1.05 MB chunk warning is
  pre-existing and unrelated).
- `npx eslint` on all six touched JS/JSX files → exit 0. Repository-wide
  `npm run lint` still fails on pre-existing errors in untouched pages
  (`Contact.jsx`, `Profile.jsx`, `AllBooks.jsx`, and others) — not introduced here.
- Emitted CSS checked for the new tokens/classes.

### Review pass (7 December 2026)

Requested by the reviewer before approving Phase 3. Screenshots captured at
1440/1280/768/390 px in `docs/review/`.

**Fixes made during review (presentation only):**

1. **Hero books were invisible.** The stage is `transform-style: preserve-3d`, so
   children are painted by real Z, not `z-index`; the front paper sheet at
   `translateZ(24px)` covered all three books at Z 0. `.hero-books` now sits at
   `translateZ(56px)`.
2. **Orphaned headline line.** `Find your next chapter.` wrapped to a lone
   `chapter.` at 1440 px. The hero title is now `clamp(2.5rem, 4.6vw, 3.5rem)`
   with a slightly wider text column (1.1fr/0.9fr) so the italic line holds on one
   line on desktop; `text-wrap: balance` on the `<em>` balances the narrow-screen
   break.
3. **Tablet footer gutter.** Four blocks in a 3-column grid left the newsletter
   alone on its own row with an empty gutter; the footer is now 2×2 below `lg`.
4. **Preloader revealed the footer.** The always-mounted `Footer` sat under the
   `70vh` loader; the preloader now fills the viewport (`100dvh`). The 5 s timing
   in `App.jsx` was **not** touched.

**Verified live (backend running on port 3000 against the configured database):**

- `/home-books` returns real data; four real listings render through `BookCard`
  with their Open Library covers.
- `scrollWidth === innerWidth` at all four widths — no horizontal overflow, no
  clipped text.
- Search: Enter submits the form; empty term shows "Please enter a search term";
  as a guest a term redirects to `/login` after the existing 2 s delay.
- "Explore more" → `/all-books`; book cards link to `/view/:id/book`.
- Duplicate `ToastContainer`: two containers mount (App + Home) but a fired toast
  renders **once** — no duplicate notifications.
- Google Fonts blocked at the network layer: the page renders on the declared
  fallbacks (Georgia / system sans), still no overflow, headline unchanged in
  line count.
- Shared header, footer and preloader render correctly on `/contact` at 1440 and
  390 px.

### Not verified

- Authenticated screens: search results, book detail, profile and every admin
  screen. There is no test account, admin account or password in the repository
  and none was created, so those pages were reviewed statically only (admin
  components use Tailwind utilities exclusively, no shared FOLIO classes).
- Stripe checkout and payment result screens.
- `books.jpg` was **not** used: it carries a visible stock watermark. It should be
  replaced or removed from the repository in a later approved change.

Work as originally scoped:

- [ ] New header: single-band editorial nav, FOLIO wordmark, profile menu
      restyled, mobile menu with `aria-expanded`, remove duplicated mobile
      account control.
- [ ] Footer restyle: Ink band, colophon + tagline, replace lorem ipsum, resolve
      the non-functional newsletter field.
- [ ] Hero: FOLIO wordmark/tagline treatment, editorial headline, preserved
      search input → `searchKey` → `/all-books` navigation logic (including the
      "enter a search term" and "please login" toasts and redirect).
- [ ] Depth pass: layered paper forms, one soft light source, floating cover
      imagery drawn from the four books already returned by `/home-books`.
- [ ] "New arrivals" section: use `BookCard`; keep the `Explore More` link to
      `/all-books`.
- [ ] Featured-authors editorial section restyle (keep the existing local
      `about.jpg`; no new dependencies).
- [ ] Testimonial section: replace the hotlinked LinkedIn photo and lorem ipsum,
      or remove the section pending approved copy.
- [ ] Replace the 5-second remote-GIF preloader with a lightweight CSS brand
      mark **without** changing the loading timing contract in `App.jsx`
      (timing fix tracked as a separate approved item).

**Must not change:** `getHomePageBooksAPI()` call, `homeBooks` mapping fields,
`searchKey` context usage, `navigate` behavior, route paths.

**Exit criteria:** homepage matches the brand direction at 375/768/1440 px; all
three search outcomes still behave identically; build + lint pass.

---

## Phase 3 — Book collection and search

**Status: Completed** (7 December 2026; approved 8 December 2026) · Depends on
Phase 2

Route: `/all-books` → `src/user/pages/AllBooks.jsx` + new `AllBooks.css`.

**Design approved for this phase:** an editorial masthead (eyebrow "The
collection", serif page title, standfirst) over a toolbar of the shared search
field and a live count; a category rail that reads as pills on narrow screens and
as a vertical ruled list from `lg`; the shared `BookCard` grid at 2/3/4 columns;
a paper-stack invitation for signed-out readers.

Work:

- [x] Restyled masthead, search field and category rail on FOLIO tokens; no
      `blue-*`, `indigo-*` or `gray-*` remains in the page.
- [x] Adopted `BookCard`; `alt` text is now per book (the hardcoded "The Da Vinci
      Code" is gone) and the sold/pending client-side filter is preserved.
- [x] Gate rebuilt as an editorial invitation with the same `/login` and
      `/signup` destinations and the same `token` condition.
- [x] Added presentation-only states: eight skeleton cards while loading, an
      empty shelf, and a request-failure panel. Fetch logic unchanged.
- [x] Debounce-free `searchKey` → `getAllBooksAPI(searchKey)` preserved, as is
      `filterBooks("all")` refetching the current search.
- [x] Shared primitives moved from `Home.css` to `src/index.css` so the
      collection reuses them: `.folio-section`, `.folio-section__head`,
      `.folio-book-grid`, `.folio-status-note`, `.folio-empty`, `.folio-search*`.

**Must not change:** endpoint, query param name `search`, category filter
semantics, route path, login gate condition — all unchanged.

**Deliberately not changed** (documented behaviour, not regressions): a category
narrows `dummyBooks`, so the filter applies to the last fetched set; typing
refetches per keystroke, which replaces the narrowed set with the new result and
can drop the checked category's pill. Changing any of this needs approval.

### Approval fix (8 December 2026)

The page was approved on one condition: the category rail must not depend on
listings the grid hides. Changed in `AllBooks.jsx` only; no request, endpoint,
filter handler, gate condition or state panel was touched.

- The rail is now derived at render from `dummyBooks` — the last fetched set,
  which `filterBooks` never narrows — through a single module-level
  `isAvailable` predicate (`status` neither `sold` nor `pending`) that the grid
  shares. The `categoryList` state and the
  `res.data.map((book) => book.category)` line it came from are gone.
- Effect: a category that exists only on sold or pending listings gets no pill,
  and the options do not change when a category is checked.
- The grid, the toolbar count and the empty-state copy still read
  `visibleBooks`, so a search or category combination with nothing available
  keeps the "Nothing on this shelf" panel. Search timing is unchanged — no
  debounce was added.

**Re-verified (8 December 2026):** a six-document payload (four available, one
sold, one pending) rendered four cards, a `4 books available` count and a rail of
Historical Fiction / Novel / Fantasy — the sold-only and pending-only categories
got no pill. Checking "Fantasy" narrowed the grid to one card and left the rail
unchanged; searching `the` (one available hit, one sold hit) left the rail at
Fantasy only; searching `dune` (pending only) showed the "Nothing on this shelf"
panel with `0 books available`. `npm run build` exit 0; `npx eslint` on
`AllBooks.jsx` and `Home.jsx` exit 0; the homepage re-measured at 1440 px (four
267 px cards, four columns) and the collection at 390 px (two columns, 158 px
cards); `scrollWidth <= innerWidth` in both.

**Verification:** a stubbed `/all-books` payload built from the four real
`/home-books` documents plus one sold, one pending and one cover-less listing
renders five cards (sold/pending hidden), one cover placeholder, and the five
categories from the response. "Novel" narrows to two; typing "the" issues one
request with `search=the` and shows two; "All categories" refetches. Guest gate,
keyboard tab order and arrow-key filtering (terracotta ring on the focused pill)
and the real-backend 401 panel were exercised at 1440/1280/768/390 px with
`scrollWidth <= innerWidth` throughout. Build and lint pass.

**Not verified:** signed-in flows through the real `/all-books` endpoint (no
credentials in the repository — the payload was stubbed in the browser only, the
backend was not modified); clicking the gate's Log in / Create an account buttons;
admin screens.

---

## Phase 4 — Book details

**Status: Completed** (8 December 2026) · Depends on Phase 1

Route: `/view/:id/book` → `src/user/pages/ViewBook.jsx`.

Work:

- [x] Editorial detail layout: cover mount with realistic shadow and page-edge
      cue, serif title, author line, metadata as a definition grid rather than a
      grey box.
- [x] Price treatment with tabular figures and `discountPrice ?? price` logic
      preserved exactly.
- [x] Abstract as long-form reading column (`max-w-[68ch]`).
- [x] Restyle the photo-viewer dialog; keep `role="dialog"`, `aria-modal`,
      `aria-labelledby`, Escape/backdrop close behavior and the existing
      `object-contain` rendering.
- [x] Restyle Buy / Back actions; keep `makePaymentAPI(id)` → `window.location.href`
      redirect untouched.
- [x] Improve the "book not found / loading" presentation without changing the
      fetch or the `res?.data` check (a true 404 state depends on the backend).
- [x] Add a subtle depth/parallax accent on the cover only (≤ 4° tilt, motion-safe).

**Must not change:** `getSingleBooksAPI`, `makePaymentAPI`, upload-image URL
resolution, price formatting currency (`en-IN`, INR), photo array handling.

**Exit criteria:** identical purchase redirect and photo viewer behavior; layout
holds at 375/768/1440 px; build + lint pass.

### Audit (8 December 2026) — approved

Read in full: `ViewBook.jsx`, `App.jsx` (route gate), `bookController.js`
(`getSingleBookController`, `bookPaymentController`, `verifyPaymentController`),
`booksModel.js`, `PaymentSuccess`/`PaymentFail`, `BookCard` and the `index.css`
tokens/primitives. No file was changed.

Findings that shape the redesign:

- The page owns exactly two behaviours: `getSingleBooksAPI(id)` on mount and
  `makePaymentAPI(id)` → `window.location.href = checkoutURL`. Both stay as they
  are.
- There is no error or not-found state. A 401, or the backend's `200 null` for a
  missing id, leaves "Loading book details..." on screen indefinitely.
- A refused checkout (403 own book, 409 sold, 400 invalid price) is silent:
  `makePayment` acts only on `status == 200` and logs the rest.
- The photo dialog has `role="dialog"`, `aria-modal` and backdrop close, but no
  Escape handler, focus trap or scroll lock.
- The Back action nests a `<button>` inside a `<Link>` to `/all-books`.
- The only seller data is `sellerEmail`; there is no seller-profile endpoint and
  no related-books endpoint, so no recommendations and no richer seller card can
  be built without new API work.
- `status` is returned but never displayed; the sold/pending filter lives in the
  collection, and `/view/:id/book` is only routed for `role === "user"`.

Open decisions recorded for the approval step: error/not-found panel, sold and
pending presentation, checkout failure feedback, Escape/focus handling in the
photo dialog, price fraction digits (₹575.00 vs ₹575), and the stray
`console.log(res.data)` in `makePayment`.

### Delivered (8 December 2026)

All approved decisions applied inside `ViewBook.jsx` and the new `ViewBook.css`.

- Four view states: skeleton while fetching, the listing, a not-found panel for
the backend's `200 null`, and a failure panel for a refused request. The fetch and
its `res?.data` check remain the only source of truth.
- Status chips from the returned `status` — Available / Pending / Rejected / Sold.
Buy is disabled only for `sold`, which the payment endpoint already refuses; a
pending listing keeps its previous purchase behaviour.
- Inline refusal feedback mapped from the existing 400/403/404/409 responses and
announced with `role="alert"`; the Stripe redirect is unchanged.
- Photo dialog: Escape close, Tab containment, focus to the close control on open
and back to the trigger on close, body scroll lock, backdrop close, `object-contain`.
- Prices use `en-IN`/INR with 0–2 fraction digits, matching the collection cards;
`—` for a missing price; the effective price stays `discountPrice ?? price`.
- Editorial drop cap on the abstract (suppressed for the "No description
provided." fallback), factual seller block, sticky cover from 64 rem, ≤1.5° hover
tilt disabled under reduced motion. The checkout URL `console.log` is gone.

**Verified (8 December 2026)** against a local stub serving the documented API
shapes: loading skeleton; available (`₹517` over struck `₹575`, Available chip);
sold (chip + disabled "Sold", no redirect note); pending (chip + enabled Buy); the
`200 null` not-found panel; the 401 failure panel. Buy issued
`GET /make-payment/available-book` and the page then navigated to the returned
`checkoutURL`; a 409 rendered "This copy has already been sold." with the button
re-enabled and no navigation. Dialog: focus on open is the close button, Tab and
Shift+Tab stay inside, Escape closes and returns focus to "View photos (2)", body
overflow restored, backdrop click closes. 1440/768/390 px: no horizontal overflow,
2/3/1-column hero, 44 px tap targets. `npm run build` exit 0,
`npx eslint src/user/pages/ViewBook.jsx` exit 0. Screenshots in `docs/review/`.

**Not verified:** a real signed-in purchase and real Stripe redirect (needs a live
account, a test card and a reachable `CLIENT_URL`); a real `/single-book` response
for a genuine id (no credentials in the repository, so payloads came from the stub).

---

## Phase 5 — Authentication and user profile

**Status: Completed** (8 December 2026) · Depends on Phase 1

Routes: `/login`, `/signup`, `/profile/:id` (+ `EditProfile` modal).

Work:

- [x] Auth screens: editorial split layout (atmosphere panel + form), FOLIO
      wordmark, restyled fields using the new `Field` styling. Keep Formik +
      Yup, the `register` prop switch, password visibility toggles, the
      confirm-password field's current (unsubmitted) behavior, and the Google
      button integration (`GoogleLogin` keeps every prop and handler; only the
      approved `theme="outline"` changed).
- [x] Keep the exact `sessionStorage` writes, `auth-change` dispatch, `setRole`
      calls and post-login navigation (`/admin-dashboard` vs `/`).
- [x] Profile header redesign: cover band, avatar treatment, edit action, bio.
      Preserve `profileImage` URL resolution and the `auth-change` listener.
- [x] Tab set: convert the three clickable `<p>` tabs into accessible buttons
      (`role="tab"`/`aria-selected` or a segmented control) **without** changing
      which panel each shows or the default panel (`sellBookStatus` starts true).
- [x] Sell-book form: restyle to Paper form surfaces; keep every field `name`,
      `required` attribute, the 3-image limit, object-URL previews/revocation,
      the AI-abstract debounce flow (`useDebounce` 500 ms + `bookAbstractAPI`),
      duplicate-title warning, `FormData` construction and `addBookAPI`.
- [x] Listed-books and purchases panels: adopt `BookCard`/status chips; keep
      loading, failure and empty states and the delete confirmation flow.
- [x] `EditProfile` modal: restyle; preserve validation order, `saveError`
      handling, `FormData` fields (`username`, `bio`, `password`, `picture`),
      `updateUserProfileAPI` and `onSaved` session update.
- [x] Ensure focus trap, Escape close and focus restoration on the modal.

**Must not change:** credentials payloads, Google handler, storage keys, profile
edit endpoint/`FormData` field names, image-upload limits.

**Exit criteria:** login/register/Google all complete, redirects identical,
profile save round-trips, book add/delete work, build + lint pass.

### Audit (8 December 2026)

Read in full: `pages/Auth.jsx`, `user/pages/Profile.jsx`,
`user/components/EditProfile.jsx`, `user/components/UserHeader.jsx`,
`context/RouterGuardContext.jsx`, `main.jsx`, `hooks/useDebounce.js`, the
`userController` + `userModel` contracts and `App.css`. No file was changed.

Findings that shape the redesign:

- `Auth.jsx` is one component with a `register` prop switch; it owns Formik +
  Yup, both password-visibility toggles, the unused confirm-password field, the
  Google credential exchange and the whole post-login sequence (`sessionStorage`
  writes, `auth-change`, `setAuthorizedUser`, `setRole`, the admin/user redirect).
  It renders no header; the global `Footer` still appears under it.
- `Profile.jsx` is one page with three tab panels controlled by three booleans
  (`sellBookStatus` starts `true`), the sell-book form with its AI-abstract
  debounce (`useDebounce` 500 ms → `/books-ai`) and duplicate-title warning, the
  listed-books panel with delete + `window.confirm`, the purchases panel, and the
  `EditProfile` modal. Both book lists load on mount, not on tab switch, and each
  keeps loading / failure / empty states.
- Tabs are `<p onClick>` elements with no roles, no keyboard handling and no
  focus styles; the active tab is only indicated by border utilities.
- `EditProfile` keeps its own validation order and `FormData` fields; the modal
  closes on backdrop `onMouseDown` and the close button, with no Escape, focus
  trap, scroll lock or focus restore.
- `/profile/:id` never reads `useParams`: the page always renders the session
  user. Deep-linking another id shows your own profile.
- The login/register responses include the bcrypt `password` hash and the app
  stores the whole `user` object in `sessionStorage` (documented risk, backend
  frozen — not addressed here).
- `rejected` is a real model value (`booksModel` enum, already rendered by
  `Profile`); the new detail-page chip for it stays.

Decisions recorded for the approval step: the Google button theme, the dead
"Forgot Password?" link, converting the `<a href>` switch links to `<Link>`,
whether to promote the status chip into `index.css`, and how far authentication
can be verified without creating an account on the configured database.

**Standing limitations:** a real Stripe checkout and a real signed-in purchase are
still unverified (no credentials, no test card, the redirect was proven against a
stub `checkoutURL`), and no real `/single-book` response has been fetched with a
valid token.

### Delivered (8 December 2026)

- **Auth spread.** Two-panel layout (atmosphere panel + Paper form card), FOLIO
  wordmark, `Field`-styled inputs, 44 px toggles, hairline divider, outline Google
  button, `<Link>` switch links. New `pages/Auth.css`.
- **Shared chip.** `.folio-chip` + tones promoted to `index.css`; `ViewBook`
  consumes it and its `.detail-chip` block is gone, with the same rendering.
- **Profile.** Forest identity band with overlapping avatar, name/email/bio on
  Ivory, Paper Edit action, `role="tablist"` tabs with Arrow/Home/End and roving
  `tabIndex`, Paper sell form, uploader, states and shared-chip book rows. New
  `user/pages/Profile.css`.
- **Modal.** Restyled `EditProfile` with Escape, focus trap, initial focus,
  scroll lock and focus restoration. New `user/components/EditProfile.css`.
- **Lint fix.** `isGeneratingAbstract` derived instead of written inside the
  debounce effect; `Auth`'s unused imports removed (two were pre-existing).

### Verified

Against a temporary in-memory stub API (`127.0.0.1:5199`) and a second dev server
(`5175`) with `VITE_API_BASE_URL` overridden — no account created, no database
write, no real user data touched:

- Login: `POST /login` payload unchanged (`{username:"demo", email, password}`) →
  toast, both `sessionStorage` keys, `auth-change`, redirect to `/`.
- Registration: `POST /register` payload unchanged → success toast → `/login`.
- Profile save: `PUT /user/edit/:id` with `FormData` fields `username`, `bio` (no
  empty `password`/`picture` parts) → header, session and dialog all updated.
- Abstract: typing a title debounces 500 ms, `POST /books-ai {title}` returns and
  fills the textarea; the duplicate-title warning appears for an existing title.
- Add book: `POST /add-book` multipart carried `title`, `author`, `publisher`,
  `language`, `isbn`, `category`, `pages`, `price`, `discountPrice`,
  `CoverImageUrl`, `abstract`, `uploadImages`; form cleared after 201.
- Delete book: confirmation accepted → `DELETE /remove-book/:id` → row removed.
- Tabs: ArrowRight/Left wrap, focus follows, roving `tabIndex`; all three panels
  render their own `tabpanel` id.
- Modal: initial focus in Username, Tab from Save wraps to Close, Shift+Tab
  returns, Escape closes, `body` overflow restored, focus back on Edit Profile.
- Layout: `scrollWidth <= innerWidth` at 1440, 768 and 390; name always on Ivory;
  all three tabs visible at 390; 44 px targets on buttons, tabs, toggles, delete
  and close.
- `npx eslint` on the four touched JSX files: exit 0. `npm run build`: exit 0.

### Not verified

- A real Google sign-in round trip (needs an allowed origin and a Google account;
  the stub only proves the handler wiring and the rendered button).
- A real signed-in `POST /login` / `PUT /user/edit` against the configured
  database — deliberately avoided (no accounts, no writes).
- A real `/books-ai` response (needs the Gemini key) and real multer image
  persistence; the stub echoes fields instead.
- Real Stripe checkout and purchase, unchanged from Phase 4.
- `npm run lint` still fails on 13 pre-existing errors in `admin/*`, `context/*`
  and `Contact.jsx` (baseline 17). The files changed here are clean.

---

## Phase 6 — Cart and checkout

**Status: Completed** (8 December 2026) · Scope resolved (payment-result screens
only) · Depends on Phase 4

**Finding:** the application has **no cart, no wishlist, and no checkout page**.
Purchases are a single book at a time: `ViewBook` calls `/make-payment/:id`,
Stripe hosts the payment page, then redirects to `/success` or `/cancel`. There is
no cart model, no cart endpoint and no wishlist storage anywhere in either
package (verified by search).

**Decision (7 December 2026):** the business model is confirmed as the existing
peer-to-peer used-book marketplace. No cart, wishlist, subscription or new business
functionality will be introduced. This phase therefore covers **only** the existing
single-book payment result screens — `/success` (`PaymentSuccess`) and `/cancel`
(`PaymentFail`) — plus the Buy affordance in `ViewBook`. This preserves all backend
behavior.

Work:

- [x] `/success`: editorial receipt-style panel; keep the `?session_id=`
      verification effect, status states (`verifying` / `verified` / `failed`),
      `verifyPaymentAPI` call and the "View my library" link logic.
- [x] `/cancel`: restyle failure panel; keep links to `/all-books` and
      `/contact`.
- [x] Preserve `App.css` animations but re-color them to the FOLIO palette and
      keep the `prefers-reduced-motion` overrides.
- [x] Buy button: single primary action with price, `accent` variant; no new
      confirmation step that delays the Stripe redirect (delivered in Phase 4).

**Exit criteria:** success verification still completes and marks the book sold;
cancel path intact; no new endpoints, no cart persistence.

**Decision required from the project owner** before this phase starts.

---

## Phase 7 — Admin dashboard

**Status: Completed** (Batches A–E done 9 December 2026, reviewed and
approved) · Depends on Phase 1

Routes: `/admin-dashboard`, `/admin-resource`, `/admin-settings`.

Work:

- [x] `AdminHeader`: Ink band, FOLIO wordmark + "Admin" eyebrow, logout;
      **remove the `<marquee>`** welcome strip. (Batch A)
- [x] `Sidebar`: quiet Paper panel, human-scale avatar, active-item indication;
      keep the three links and the profile-image resolution. (Batch A)
- [x] `Dashboard`: replace emoji KPI cards with typographic stat cards; restyle
      Recharts they already use (`BarChart`, `PieChart`) with the FOLIO palette.
      **Do not present mock values as real analytics** — label them clearly as
      sample data or remove the panels, pending a data decision. (Batch C:
      removed the mock KPIs, both charts and RechartsDevtools; the page is now a
      navigation landing for Resources and Settings with no invented metrics.)
- [x] `Resource`: book approval cards + user list with real loading/empty/error
      states (currently missing) and accessible tabs; keep `adminBooksAPI`,
      `editBookStatusAPI`, `getAllUserAPI`, and the sold/approved/approve
      branching exactly. (Batch B — 9 December 2026; detail in `CHANGELOG.md`)
- [x] `Settings`: replace the "settings content" placeholder with a branded empty
      state. Do not invent settings that do not exist. (Batch D — 9 December
      2026: masthead plus one empty panel with the approved copy; no controls,
      no API call, route and guard unchanged.)
- [x] Admin shell responsive: sidebar above content on mobile, no horizontal
      overflow, content area scrolls independently (as `Resource` already does).
      (Batch A; re-measured at 1440/768/390/320 in Batch E.)
- [x] Batch E cleanup: header wordmark and Logout aligned to the page content
      column (0 px delta at 1440/768/390/320), avatar URLs normalized to a single
      `/uploads/` segment, admin lint clean. Non-admin lint errors remain out of
      scope and are recorded in `docs/review/README.md`.

**Must not change:** admin endpoints, approval semantics, role checks, route
paths, logout behavior.

**Exit criteria:** approval action still works and refetches; admin layout holds
at 375/1440 px; build + lint pass.

---

## Phase 8 — Responsive testing and quality assurance

**Status: Not Started** · Depends on Phases 2–7

Work:

- [ ] Responsive matrix at 320 / 375 / 640 / 768 / 1024 / 1280 / 1440 px for
      every route in `docs/PROJECT_ARCHITECTURE.md` §3, in both auth states and
      as admin.
- [ ] Keyboard pass: tab order, visible focus, modal focus trap, menu/dialog
      Escape behavior, skip-link decision.
- [ ] Accessibility pass: heading order, landmarks (`<main>` added where missing),
      labels, `aria-*` attributes, alt text, form errors, 200% zoom.
- [ ] Contrast audit of every foreground/background pair actually used,
      especially Terracotta text/buttons.
- [ ] Motion audit: no animation under `prefers-reduced-motion`; no layout shift;
      no janky scroll-linked effects.
- [ ] Cross-browser spot check (Chromium, Firefox, Safari) for `backdrop-filter`,
      `perspective`, `clamp()`, `text-wrap`.
- [ ] Regression checklist: search, category filter, login/register/Google,
      profile save, book add/delete, AI abstract, Stripe buy → success/cancel,
      admin approve, 404, logout. Compare against the pre-redesign behavior.
- [ ] `npm run lint` + `npm run build` clean for `bookstore-app/`.
- [ ] Update `docs/CHANGELOG.md` and close out statuses here.

**Exit criteria:** every checklist item verified or explicitly reported as
unverified with the reason (e.g. no Stripe test credentials, no admin account).

---

## Cross-phase guardrails

Applies to every phase:

1. `bookstore-app-server/` is never edited.
2. No route path, API path, request payload, response field, `sessionStorage`
   key, or auth/role rule changes.
3. No dependency is installed without written approval recorded in
   `docs/CHANGELOG.md`. 3D and animation libraries are excluded by default.
4. No new page, feature, or empty scaffolding beyond the phases above. In
   particular: no cart, wishlist, reviews, ratings, recommendations or real
   analytics unless scope is explicitly extended.
5. Every phase ends with build + lint + the flow smoke test for that screen.
6. Each phase records its outcome in `docs/CHANGELOG.md` before the next begins.

---

## Risks to the plan

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Backend is remote/hosted and may be unavailable during UI work | Screens cannot be smoke-tested end to end | Confirm a test backend and credentials before Phase 2; otherwise verify visual states with existing data paths only and report the gap |
| No admin account / no Stripe test keys available | Phases 6–7 cannot be verified | Raise early; do not fake verification |
| Terracotta contrast failures | Brand palette may need a darkened text variant | Measure in Phase 1; define `terracotta-ink` token if needed |
| ~~Scope ambiguity around "cart and checkout" (Phase 6)~~ | Resolved | Business model confirmed 7 Dec 2026: single-book purchase, no cart/wishlist. |
| Preloader and 401 handling are logic bugs, not styling | Redesign may be blamed for existing behavior | Documented in architecture §11; fix only with explicit approval |
| Font licensing | Cannot ship chosen faces | Confirm license during Phase 1 font selection |

---

## Open items requiring a decision

1. ~~**Phase 6 scope**~~ — **Resolved:** peer-to-peer marketplace confirmed; no
   cart, wishlist or new business functionality. Phase 6 is limited to the
   existing payment-result screens.
2. ~~**Font families**~~ — **Resolved:** DM Serif Display + DM Sans (SIL OFL 1.1),
   loaded via Google Fonts. Recorded in `docs/DESIGN_SYSTEM.md` §2.
3. **Header social icons and newsletter field:** not removed (no approval to
   delete content). Both are currently non-functional — the newsletter input has
   no handler and the glyphs are decorative. Keep, wire up, or remove?
4. **`books.jpg`:** contains a visible stock watermark and is no longer used.
   Replace with a licensed image or delete the file?
4. **Dashboard mock data:** label as sample, or remove the charts?
5. **Testimonial and "Featured Authors" copy:** approve replacement copy, or
   remove these sections?
6. **Preloader:** keep the 5-second delay, shorten it, or remove it? (Timing
   lives in `App.jsx` logic and changes behavior.)
7. **Test backend + accounts:** which backend URL, user account, and admin
   account should the redesign be tested against?
8. **Existing behavioral bugs** (all-books regex, `/single-book` 200-null,
   category filter reset, 401 handling, no token expiry): out of scope to fix —
   confirm they stay as-is for the redesign.
