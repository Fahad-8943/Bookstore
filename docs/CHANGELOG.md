# FOLIO — Changelog

A chronological record of significant project changes: documentation,
architecture decisions, dependencies, and (later) redesign deliveries.

Format per entry: date, type (`Docs`, `Decision`, `Dependency`, `UI`, `Fix`,
`Scope`), what changed and why. Newest entries at the top of the year. This file
records project-level changes — not individual commits.

---

## 2026

### 9 December 2026 — Phase 7 Batch E: admin cleanup and regression pass

**Fix — header alignment, avatar URL normalization, final admin lint**

- Header: `.admin-header__bar` no longer zeroes the container padding. It uses
the admin shell box (72 rem content well + 15 rem sidebar, max 87 rem) with the
same padding steps as the pages, so the FOLIO wordmark starts and the Logout
button ends exactly where page content starts and ends. Measured 0 px
difference at 1440, 768, 390 and 320 px on Dashboard, Resource and Settings. No
brand, copy, logout or social-icon change; the social icons still hide below
48 rem.
- Sidebar avatar: the API base URL's trailing slash is trimmed and leading
slashes or an `uploads/` prefix are stripped, so a relative picture always
resolves to `{base}/uploads/{file}` with no doubled slash. Absolute HTTP URLs
are unchanged and a missing picture still shows the icon fallback.
- Resource user avatars use the same normalization, which fixes the same
doubled-slash URL there.
- Lint: no errors or warnings remain in any admin file. The existing single
`eslint-disable-next-line` above `getBooks()` stays because the rule flags the
fetch call regardless; no API call, payload, timing or business rule changed.
- Project lint still reports 7 errors, all in non-admin files
  (`RouterGuardContext`, `SearchContext`, `Contact`); they are untouched and
  listed in `docs/review/README.md`.

**Files:** `admin/admin.css`, `admin/components/Sidebar.jsx`,
`admin/pages/Resource.jsx`. No dependency change.

### 9 December 2026 — Phase 7 Batch D: admin settings empty state (FOLIO redesign)

**UI — `/admin-settings` becomes a FOLIO editorial empty state**

Replaced the "settings content" placeholder with a page masthead (`Admin
workspace` eyebrow, `Settings` heading) and one quiet canvas panel holding a 2 px
terracotta rule and the message "Administrative settings aren't available yet."
in DM Serif Display. No control, form, toggle, preference, save button, sample
setting or API call was added. New page-scoped `admin/pages/Settings.css` uses
the shared tokens and the same page alignment as Dashboard and Resource; the
panel is capped at 42 rem and stacks full width on narrow screens. The
`/admin-settings` route and its admin guard are unchanged.

**Files:** `admin/pages/Settings.jsx`, `admin/pages/Settings.css` (new).

### 9 December 2026 — Phase 7 Batch C: admin dashboard (FOLIO redesign)

**UI — `/admin-dashboard` becomes an editorial landing page; mock analytics removed**

Removed all three hardcoded `100+` KPI cards, both Recharts charts (`BarChart`,
`PieChart`), the `generateMockData` datasets, both `RechartsDevtools` instances
and every chart import. Nothing replaced them: no fake, sample or placeholder
numbers, and no new API call. The page now has the heading `Dashboard`, the
introduction "Manage your bookstore resources and administrative workspace.", and
two navigation cards — "Manage resources" → `/admin-resource` and "Settings" →
`/admin-settings` — with the approved descriptions.

New page-scoped `admin/pages/Dashboard.css` (shared tokens only): an Ink primary
card with a terracotta rule, a canvas secondary card, both stacked below 64rem,
a 2px terracotta focus ring, and reduced-motion overrides. The shared header and
sidebar are untouched, and no route, guard, API or backend file changed.

**Bundle:** 689 → 275 modules; `dist` JS 1,058.84 kB → 616.76 kB, CSS 86.06 kB.
`recharts` and `RechartsDevtools` no longer appear in the built output.
`recharts` stays in `package.json` (not uninstalled).

**Files:** `admin/pages/Dashboard.jsx`, `admin/pages/Dashboard.css` (new).

### 9 December 2026 — Phase 7 Batch B: admin resource page (FOLIO redesign)

**UI — `/admin-resource` rebuilt with accessible tabs, FOLIO cards and real states**

The clickable `<p>` tabs are now a tab set: `role="tablist"`, `role="tab"` with
`aria-selected`, `aria-controls`, roving `tabIndex`, and two `role="tabpanel"`
panels with matching ids and `aria-labelledby`. ArrowLeft/ArrowRight wrap, Home
and End jump to the first and last tab, and focus moves with selection
(automatic activation); Enter and Space work through the native button. The
focused tab has a 2px terracotta ring. Tab switching still drives the existing
`bookList` / `userList` booleans, so `adminBooksAPI` and `getAllUserAPI` are
called on the same triggers as before.

Book cards use the shared `.book-cover`, `.folio-chip` and `.btn` primitives and
keep author, title, price and status. The sold / approved / approve branch is
unchanged and approval still calls `editBookStatusAPI(id)` only. Absolute
`CoverImageUrl` values pass through untouched; relative filenames resolve as
`{VITE_API_BASE_URL}/uploads/{filename}` with leading slashes and a leading
`uploads/` segment stripped, so the path never doubles. A missing URL or a failed
image shows the shared cover placeholder.

New states: loading while each request runs, a fetch error panel, and an empty
state with the exact copy `No books awaiting approval.` (never shown while
loading or after a failure). Approval feedback is a `role="status"` message:
success is announced and the list is refreshed through the same `getBooks` call;
failure keeps the current list and never shows success. The Users panel gains
loading, error and empty states, keeps the avatar URL expression unchanged and
no longer logs the response.

New page-scoped `admin/pages/Resource.css` (shared tokens only). Reduced motion
respected; responsive at 320 / 390 / 768 / 1440 px with no horizontal overflow.
APIs, contracts, backend, routes, guards and the shared admin shell are untouched.

**Files:** `admin/pages/Resource.jsx`, `admin/pages/Resource.css` (new).

### 8 December 2026 — Phase 7 Batch A: admin shell (FOLIO redesign)

**UI — admin header and sidebar rebuilt on the FOLIO system**

`AdminHeader.jsx` now renders an Ink band with the FOLIO wordmark, a terracotta
"Admin" eyebrow, accessible social icons and a logout button with a visible
focus ring. The `<marquee>` welcome strip is removed entirely (no replacement
ticker). The hotlinked third-party logo is replaced by the wordmark. Logout
behavior is preserved byte-for-byte: clears `sessionStorage` `user` and `token`,
dispatches `auth-change`, navigates to `/login`. Icon-only interactive elements
carry `aria-label`.

`Sidebar.jsx` now uses a Paper panel with the FOLIO visual system: circular
avatar with the existing profile-image resolution and "FOLIO Admin" fallback,
active-link indication via `aria-current="page"` and an `is-active` class driven
by `useLocation`, visible focus rings, and the existing Home / All Books /
Settings destinations. Imports corrected to `react-router-dom`. New shared
`admin/admin.css` (no new tokens).

Pages, routes, guards, API calls and backend untouched. Dashboard/Resource/
Settings page content is unchanged in this batch.

### 8 December 2026 — Phase 6: payment-result screens

**UI — `/success` and `/cancel` rebuilt on the FOLIO system**

`PaymentSuccess.jsx` and `PaymentFail.jsx` now render an editorial result panel
(Paper on Ivory, FOLIO display title, eyebrow, status line) using a new shared
`PaymentResult.css`. `App.css` keeps the enter/ring/mark-draw keyframes, timings,
easing and the `prefers-reduced-motion` overrides; only the recoloring moved into
tokens. The `?session_id=` verification effect, the `verifying` / `verified` /
`failed` states, the `verifyPaymentAPI` call, the 200 response check, the
`sessionStorage`-derived "View my library" link and the `/all-books` + `/contact`
links are unchanged. The `book` object returned by the verification endpoint is
not rendered. The cancellation copy is neutral ("Checkout cancelled" / "Your
checkout was cancelled") and makes no claim about whether money was charged.

**Fix — status line is now an ARIA live region**

The verification status `<p>` carries `role="status"` and `aria-live="polite"`
so screen readers announce verifying → verified/failed transitions.

**Files:** `PaymentSuccess.jsx`, `PaymentFail.jsx`, `PaymentResult.css` (new),
`App.css` (token recolor only). No backend, API, route, guard, `UserHeader`,
`Footer` or `index.css` change.

### 8 December 2026 — Phase 5: authentication and profile

**UI — `/login` and `/signup` rebuilt as an editorial spread**

`Auth.jsx` now renders a two-panel page: an atmosphere panel (the existing
`background.jpg` under a Forest→Ink wash, FOLIO wordmark, tagline) and a Paper form
card on Ivory with `Field`-styled inputs, 44 px password toggles, a hairline “or”
divider and the Google button in its own slot. Below 64 rem the panel collapses to a
short band. New page-scoped `Auth.css`; no new component and no dependency.

Formik + Yup, the `register` prop, both visibility toggles, the unsubmitted
confirm-password field, `resetForm()`, the credential exchange and the whole
post-login sequence (`sessionStorage`, `auth-change`, `setAuthorizedUser`,
`setRole`, admin vs user redirect) are byte-for-byte the same calls. Three unused
imports were removed so the file lints, and the switch links became `<Link>` so
switching screens no longer reloads the app.

**Fix — the Google credential is no longer logged**

The four `console.log` calls are gone, including the one that printed the decoded
credential JWT. `GoogleLogin` keeps every prop except `theme`, now `outline` to sit
on Ivory.

**Decision — one status chip for the whole product**

`.folio-chip` (+ `--available` / `--approved` / `--sold` / `--rejected`) moves into
`index.css`; `ViewBook` consumes it and its page-local `.detail-chip` block is
deleted. Visual output is unchanged: `pending` still falls back to the neutral base
on the detail page, and `rejected` keeps the `sold` tone it had.

**UI — `/profile/:id` on the FOLIO system**

A Forest identity band with an overlapping avatar, the name and email on Ivory, a
Paper Edit action, a real tab list and Paper surfaces for the sell form, the listed
books and the purchases. The three `<p onClick>` tabs became `role="tab"` buttons
with `aria-selected`, `aria-controls`, roving `tabIndex` and Arrow/Home/End keys;
the same three booleans still drive the same three panels and the same default.
Listed books use the shared chips and the same 0–2 decimal `en-IN` price rule as
the collection. New page-scoped `Profile.css`.

Every handler, request, validation, limit and confirmation is untouched: field
`name`s and `required`/`min` attributes, the 3-image cap with object-URL previews
and revocation, the 500 ms `useDebounce` → `/books-ai` flow, the duplicate-title
warning, `FormData` keys (`uploadImages`, `CoverImageUrl`, `discountPrice`,
`abstract`), `addBookAPI`, `removeBookAPI` with its `window.confirm`, and the
auth-change listener.

**Fix — the abstract “generating” flag is derived, not written in an effect**

`isGeneratingAbstract` was set synchronously inside the debounce effect, which the
project’s hooks lint rejects. It is now computed from the typed title and the last
resolved title; clearing the title still clears the abstract. Behaviour and the
`Generating abstract...` placeholder are unchanged.

**UI — `EditProfile` modal, with a real keyboard contract**

Restyled to the FOLIO panel and given Escape close, a Tab focus trap, initial focus
in the username field, `body` scroll lock and focus restoration to the Edit Profile
button. Validation order, `saveError`, `FormData` fields, `updateUserProfileAPI`
and the `onSaved` session update are unchanged, as is the backdrop
`onMouseDown` close. New page-scoped `EditProfile.css`.

**Verification** — stub-only success paths on a temporary API and a second dev
server (no database writes): login, registration, abstract generation, add book,
delete book and profile save all round-tripped with unchanged payloads; tabs and
modal keyboard, Escape, trap and restore checked; `scrollWidth <= innerWidth` at
1440/768/390. `npm run lint` still reports the 13 pre-existing errors in
`admin/*`, `context/*` and `Contact.jsx` (baseline was 17; this phase removed the
four in its own files) and `npm run build` passes.

**Docs** — this entry, `REDESIGN_PLAN` Phase 5, `DESIGN_SYSTEM` §19,
`PROJECT_ARCHITECTURE` 7.2 and `review/README`.

### 8 December 2026 — Phase 4: book details page

**UI — `/view/:id/book` rebuilt on the FOLIO editorial system**

`ViewBook.jsx` keeps both of its calls — `getSingleBooksAPI(id)` on mount and
`makePaymentAPI(id)` → `window.location.href = checkoutURL` — and replaces the
slate/indigo/emerald card with an editorial detail page: a Paper cover mount with
a page-edge cue and warm shadow, serif title, tabular price pair, status chip,
hairline metadata grid, a factual "Listed by" block and the abstract as a
long-form column with a drop cap. Composition lives in the new `ViewBook.css`.

**UI — states that did not exist before**

A skeleton while the request is in flight, a "This book is not on the shelf" panel
for the backend's `200 null`, and a failure panel for a refused request replace
the indefinite "Loading book details..." line. Chips render the returned `status`;
Buy is disabled only for `sold`, which the payment endpoint already rejects.

**Fix — checkout refusals are explained**

`makePayment` used to log its response and do nothing else. It now maps the
existing 400/403/404/409 statuses to a `role="alert"` note under the button and
re-enables it; the success path is still the same redirect. The stray
`console.log(res.data)` that printed the checkout URL is removed.

**Fix — photo dialog accessibility**

Escape close, Tab containment, focus to the close control on open and back to the
trigger on close, and a body scroll lock, on top of the existing `role="dialog"`,
`aria-modal`, `aria-labelledby` and backdrop close.

**Fix — price formatting matches the cards**

`en-IN`/INR with `minimumFractionDigits: 0`, so the detail page reads `₹517`
rather than `₹517.00`.

**Verified** — against a temporary local stub serving the documented response
shapes: loading, available, sold, pending, `200 null` and 401 states; Buy issued
`GET /make-payment/...` and followed the returned `checkoutURL`; a 409 rendered
the notice without navigating; dialog focus, Escape, backdrop close and scroll
lock exercised; 1440/768/390 px with no horizontal overflow and 44 px tap targets.
`npm run build` exit 0 and `npx eslint src/user/pages/ViewBook.jsx` exit 0.
Screenshots in `docs/review/`.

**Not verified** — a real signed-in purchase and Stripe redirect (no credentials
in the repository; the redirect was proven against a stub `checkoutURL`).

### 8 December 2026 — Phase 3 approved: category rail fixed

**Fix — the rail no longer offers a category with no visible book**

`getbooks` built its category list from `res.data.map((book) => book.category)`,
so every returned listing contributed a pill — including the sold and pending
listings the grid filters out. A category that only had those could narrow the
shelf to nothing. The rail is now derived at render from `dummyBooks` (the last
fetched set, which `filterBooks` never narrows) through one module-level
`isAvailable` predicate that the grid shares. The `categoryList` state is gone.

No request, endpoint, search or filter handler, gate condition or empty state
changed: the empty shelf panel and the `visibleBooks` count still come from the
same filtered set, and search timing is untouched — no debounce was added.

**Scope** — `bookstore-app/src/user/pages/AllBooks.jsx` and documentation only;
the backend and unrelated pages were not touched. Phase 3 is marked complete in
`docs/REDESIGN_PLAN.md`.

### 7 December 2026 — Phase 3: collection page

**UI — `/all-books` rebuilt on the FOLIO system**

`AllBooks.jsx` keeps every piece of its logic — `getAllBooksAPI(searchKey)` on each
keystroke, `dummyBooks` + `filterBooks(category)` with `"all"` refetching, the
`token` gate, the sold/pending filter, the `searchKey` context and
`/view/:id/book` links — and replaces the `blue-*`/`indigo-*` card markup with an
editorial masthead, the shared search field, a category rail and a `BookCard`
grid. The page composition lives in the new `AllBooks.css`.

**UI — states**

Loading shows eight skeleton cards (`aria-hidden`, plus a screen-reader status
line), an empty shelf and a failed request each get a panel, and the signed-out
gate is an invitation card with a CSS paper-stack ornament. The gate keeps the same
`/login` and `/signup` destinations and the same `token` condition.

**Decision — shared primitives moved to `index.css`**

`.folio-section`, `.folio-section__head`, `.folio-book-grid`, `.folio-status-note`,
`.folio-empty` and the `.folio-search*` block were declared in `Home.css`; the
collection uses all of them, so they moved to `src/index.css` unchanged. No visual
change on the homepage.

**Fix — collection alt text**

`BookCard` derives `alt` from title and author, so the hardcoded "The Da Vinci
Code" alt is gone. `PROJECT_ARCHITECTURE.md` §11 item 13 updated; the filter
behaviour it also records was left alone as documented.

**Behaviour kept, lint unblocked**

The gate token is now read in `useState` initialisation instead of inside the
effect, and the fetch is declared before the effect, so `eslint` on the file exits
0. Requests and results are unchanged.

**Verified** — a stubbed `/all-books` payload built from the four real `/home-books`
documents plus a sold, a pending and a cover-less listing renders five cards (sold
and pending hidden) and five categories; "Novel" narrows to two; typing "the"
issues one request with `search=the` and shows two; "All categories" refetches;
the count follows the visible set. Guest gate, keyboard tab order with arrow-key
filtering (terracotta ring on the focused pill) and the real-backend 401 panel were
exercised at 1440/1280/768/390 px with no horizontal overflow. `npm run build`
passes and `npx eslint` on the page exits 0. Screenshots in `docs/review/`.

**Not verified** — signed-in use of the real endpoint (no credentials in the
repository; the payload was stubbed in the browser, the backend was untouched),
the gate's button destinations, and admin screens.

### 7 December 2026 — Phase 2 review pass

**Fix — hero composition was painting the books behind the paper**

The hero stage is a `preserve-3d` context, so its children sort by real Z rather
than `z-index`; the front sheet at `translateZ(24px)` hid all three books. The book
group now sits at `translateZ(56px)`. Rule recorded in `DESIGN_SYSTEM.md` §16.

**Fix — hero headline orphan**

`Find your next chapter.` left a single word on its own line at 1440 px. The hero
title is capped at `3.5rem` with a wider text column, and the italic `<em>` uses
`text-wrap: balance` on narrow screens.

**Fix — footer and preloader**

The footer uses a 2×2 grid below `lg` (four blocks in three columns left an empty
gutter), and the preloader fills the viewport so the always-mounted footer is not
visible under it. Preloader timing in `App.jsx` unchanged.

**Verified** — live backend data renders real listings; no horizontal overflow at
1440/1280/768/390; Enter submits search, guest search redirects to `/login`;
"Explore more" and book-card links resolve; a single toast renders despite two
mounted `ToastContainer`s; the page falls back to Georgia/system fonts with Google
Fonts blocked; shared header/footer/preloader intact on `/contact`. Screenshots in
`docs/review/`. Authenticated and admin screens remain unverified (no credentials).

### 7 December 2026 — Phase 1 and Phase 2 delivered

**Decision — Business model confirmed**

FOLIO remains the existing peer-to-peer used-book marketplace: register/log in,
browse other users' listings, view details, list own books, submit for admin
approval, buy approved books individually, manage the account. Admins keep book
approval and management. No retail-store model, cart, wishlist, subscription or
new business functionality. Phase 6 of the redesign is limited to the existing
payment-result screens.

**Decision — Typography: DM Serif Display + DM Sans**

Both are SIL Open Font License 1.1 (commercial use, embedding, self-hosting
permitted). Loaded through a Google Fonts `@import` in `src/index.css`; no font
package installed. The legacy global `* { font-family: "Lato" }` rule was removed.

**UI — Phase 1: FOLIO design system**

`bookstore-app/src/index.css`: `@theme` tokens (brand palette, ink scale, `canvas`,
`terracotta-ink`, `forest-soft`, `brick`, DM families, radii, `shadow-card`,
`shadow-lift`, `shadow-float`, `ease-editorial`), base layer with a shared
`:focus-visible` ring, and primitives — `.folio-container`, `.folio-h1`,
`.folio-h2`, `.folio-dek`, `.eyebrow`, `.folio-link`, `.btn`/`-primary`/`-accent`/
`-outline`/`-ghost`/`-sm`, `.field`/`.field-pill`, `.book-cover`, plus header,
mobile nav, popover, footer and preloader styles, all with reduced-motion paths.

**UI — Phase 2: homepage redesign**

Homepage rebuilt on the new system: CSS-only layered 3D hero (paper sheets,
floating books, warm light, contact shadow, hover tilt, `@supports`-gated scroll
parallax), real `/home-books` data rendered through the new
`src/components/BookCard.jsx`, an editorial block using `about.jpg`, and a factual
how-it-works section replacing the lorem-ipsum testimonial. `UserHeader`,
`Footer` and `Preloader` restyled; the hotlinked remote logo and Dribbble GIF were
replaced with the FOLIO wordmark and CSS loader. `index.html` title/description
updated.

Preserved unchanged: every API helper and contract, `handleSearch` toast/redirect
logic and its destinations, the `searchKey` context, all route paths, the
`sessionStorage` keys, the `auth-change` events, and the `App.jsx` preloader
timing. No backend file was touched, no package installed.

**Verification:** `npm run build` exit 0; `npx eslint` on the six touched JS/JSX
files exit 0 (repository-wide lint still fails on pre-existing errors in untouched
pages). The emitted CSS contains the new tokens and classes. Search, login
redirect and Stripe flows were not exercised (they need the backend and an
account); no browser screenshot review was performed.

**Finding — unused/unsafe assets**

`src/assets/books.jpg` carries a visible stock watermark and is no longer
referenced. `src/assets/hero.png` is a purple template graphic. Both are left in
place (no deletions) and flagged for an approved cleanup.

---

### 7 December 2026 — Project audit and documentation baseline

**Docs — Project audit and documentation baseline**

Completed a full read-through of the existing bookstore application (22 frontend
source files, 9 backend source files, both `package.json` files, configs and
example env files) and created the documentation set that governs the FOLIO
redesign:

- `AGENTS.md` — project overview, verified stack, coding conventions,
  architecture and backend-protection rules, API integration rules, dependency
  approval process, testing requirements, git/change-management rules,
  inspect-first protocol, anti-rewrite guidance.
- `docs/BRAND_GUIDELINES.md` — FOLIO identity: palette (Warm Ivory `#F7F4ED`,
  Ink `#24231F`, Terracotta `#B96848`, Forest Green `#344B3F`, Paper `#EAE4D8`),
  typography direction, imagery incl. 3D/depth constraints, hierarchy, tone,
  consistency rules.
- `docs/DESIGN_SYSTEM.md` — proposed tokens, type scale, spacing, layout,
  buttons, navigation, book cards, forms, breakpoints, hover/transition
  behavior, accessibility requirements. Explicitly separates proposed components
  from the components that actually exist.
- `docs/PROJECT_ARCHITECTURE.md` — verified folder structure, frontend and
  backend routes, API contracts, Mongoose models, auth flow, external
  integrations, dependency inventory, styling state, and a known-risks register.
- `docs/REDESIGN_PLAN.md` — eight-phase roadmap with status tracking, exit
  criteria, guardrails, risks and open decisions.
- `docs/CHANGELOG.md` — this file.

Why: the redesign must not disturb a working frontend/backend contract, and no
reliable architecture documentation existed.

**Decision — Frontend-only scope**

Established that the redesign is strictly presentation: no changes to
`bookstore-app-server/`, API paths, payloads, auth/role logic, storage keys or
route paths. Backend issues found during the audit are recorded in the
architecture document and deferred to a separate, approved workstream.

**Decision — No cart or wishlist exists**

Verified that the application has no cart, wishlist or checkout page. Purchases
are single-book Stripe Checkout from the book detail page, with `/success` and
`/cancel` return routes. Phase 6 was marked **Blocked** pending an owner decision
between redesigning the existing payment-result screens (no backend change) and
authorizing a real cart (backend work, currently out of scope).

**Decision — Depth via CSS, not libraries**

3D/parallax/layered depth must be implemented with CSS (transforms, gradients,
warm layered shadows, `perspective`, `backdrop-filter`), with reduced-motion
support. No 3D or animation library may be installed without written approval.

**Verified — No test infrastructure**

Neither package has a test runner (`bookstore-app-server` `test` script exits 1;
`bookstore-app` has no tests). Required verification for UI work is
`npm run lint`, `npm run build`, and a manual flow smoke test per screen.

**Scope — No application code changed**

No file under `bookstore-app/` or `bookstore-app-server/` was created, modified,
renamed or deleted. No packages were installed. No servers were started and no
API calls were made.

---

## How to add an entry

Copy the structure above:

```
### <Day Month Year>

**<Type> — <Short title>**

What changed, and why. Name the files or routes affected.

**Decision — <title>**   (for architectural or scope decisions)
```

Types in use: `Docs`, `Decision`, `Dependency`, `Scope`, `UI`, `Fix`.

Rules:

- Every dependency install, removal or upgrade gets its own `Dependency` entry
  with the approval reason (see `AGENTS.md` §9).
- Every completed redesign phase gets a `UI` entry naming the routes/screens
  touched and the verification performed (build, lint, manual flows).
- Never record secrets, tokens or credentials here.
