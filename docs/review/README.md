# Review screenshots — Phases 2–5

Captured 7 December 2026 against the local dev server (`127.0.0.1:5174`) with the
backend running on `localhost:3000`.

Full-page captures were taken with Chrome DevTools `Emulation.setDeviceMetricsOverride`
because `--window-size` clamps to ~500 px and misreports narrow viewports. Rendered
results were also measured in-page: `scrollWidth <= innerWidth` at every width
below.

## Phase 3 — collection page (`/all-books`)

`/all-books` requires a Bearer token and no account exists in this repository, so
the page was rendered with a **stubbed** `/all-books` response (CDP `Fetch`
interception in the review browser only — nothing in the project or the backend
was changed). The stub was built from the four real `/home-books` documents plus a
sold listing, a pending listing and a cover-less listing, so the client-side
sold/pending filter, the cover placeholder and the discount/original price pair
are all visible. Categories in the rail therefore come from a response that
contains hidden listings, exactly as the API returns them.

| File | Viewport | What it shows |
| --- | --- | --- |
| `collection-1440.png` | 1440 × 1829 | Full collection, desktop: rail + 4-up grid |
| `collection-1280.png` | 1280 × 1829 | Laptop |
| `collection-768.png` | 768 × 2045 | Tablet: wrapped pills, 3-up grid |
| `collection-390.png` | 390 × 2852 | Mobile: 2-up grid, stacked masthead |
| `collection-loading-1440.png` | 1440 | Skeleton state during the request |
| `collection-1440-filtered.png` | 1440 | \"Novel\" selected — two results |
| `collection-gate-1440.png` | 1440 × 1023 | Signed-out invitation |
| `collection-gate-390.png` | 390 × 1418 | Signed-out invitation, mobile |
| `collection-error-1440.png` | 1440 × 1133 | Real-backend 401 → failure panel |

## Phase 4 — book details (`/view/:id/book`)

`/view/:id/book` is routed only for `role === "user"` and `/single-book/:id`
needs a Bearer token, so the page was rendered against a **local stub** serving the
documented response shapes: a temporary Node server on `127.0.0.1:5199` plus a
second dev server with `VITE_API_BASE_URL` overridden in its process environment.
Nothing in the project, its `.env` files or the backend was changed, and the stub
was stopped afterwards. Cover and photo images are generated SVGs and the
abstracts are constructed listing text, not book copy.

| File | Viewport | What it shows |
| --- | --- | --- |
| `detail-1440.png` | 1440 × 1654 | Available listing: mount, chip, price pair, metadata, seller, drop cap |
| `detail-768.png` | 768 | Tablet: two-column hero, stacked metadata |
| `detail-390.png` | 390 | Mobile: single column, full-width actions |
| `detail-loading-1440.png` | 1440 | Skeleton while the request is in flight |
| `detail-sold-1440.png` | 1440 | Sold: chip, disabled "Sold", no redirect note |
| `detail-missing-1440.png` | 1440 | `200 null` → "This book is not on the shelf" |
| `detail-photos-1440.png` | 1440 | Photo dialog open over the page |
| `detail-chip-available-1440.png` | 1440 | Available status: chip and price pair on the detail page |
| `detail-chip-available-768.png` | 768 | Available status at tablet width |
| `detail-chip-available-390.png` | 390 | Available status at phone width |
| `detail-chip-available-390-price.png` | 390 | Available status: chip and price pair on a phone |
| `detail-chip-pending-1440.png` | 1440 | Pending review status on the detail page |
| `detail-chip-rejected-1440.png` | 1440 | Rejected status on the detail page |
| `detail-chip-sold-1440.png` | 1440 | Sold status on the detail page |

## Phase 5 — authentication and profile

`/profile/:id` is routed only for `role === "user"`, and no account exists in this
repository, so the flows were exercised against a **local stub** (Node on
`127.0.0.1:5199` plus a second dev server with `VITE_API_BASE_URL` overridden in
its process environment). The stub answers in memory: it creates no account, writes
no database record and was stopped afterwards. Session state for the profile
captures came from the stub login (`sessionStorage` only). Covers are generated
SVGs and abstracts are stub text, not book copy.

| File | Viewport | What it shows |
| --- | --- | --- |
| `auth-1440.png` | 1440 | Login: atmosphere panel, form card, outline Google button |
| `auth-signup-1440.png` | 1440 | Register: four fields, two toggles |
| `auth-768.png` | 768 | Tablet: panel as a band above the form |
| `auth-390.png` | 390 | Mobile: band, card, 44 px controls |
| `profile-1440.png` | 1440 | Sell Book: band, avatar, tabs, Paper form |
| `profile-768.png` | 768 | Tablet: identity row, two-column form |
| `profile-390.png` | 390 | Mobile: stacked identity, all three tabs visible |
| `profile-books-1440.png` | 1440 | Book Status: four listings, shared chips, prices |
| `profile-books-768.png` | 768 | Book Status at tablet width |
| `profile-books-390.png` | 390 | Book Status, single column |
| `profile-purchases-1440.png` | 1440 | Purchase Status: Purchased chip |
| `edit-profile-1440.png` | 1440 | Modal: focus in the username field, scroll locked |
| `edit-profile-390.png` | 390 | Modal on a phone, scrolling inside the panel |

## Phase 6 — payment-result screens (`/success`, `/cancel`)

Both routes are gated behind `role === "user"` and `/verify-payment` needs a
Bearer token, so the screens were rendered against a **local stub** (Node on
`127.0.0.1:5199` plus a second dev server with `VITE_API_BASE_URL` overridden in
its process environment). The stub answers in memory: it creates no account,
writes no database record and was stopped afterwards. Session state came from
`sessionStorage` only.

| File | Viewport | What it shows |
| --- | --- | --- |
| `payment-success-1440.png` | 1440 | Verified state: forest mark, "Thank you for your purchase", "View my library" |
| `payment-success-768.png` | 768 | Verified state, tablet |
| `payment-success-390.png` | 390 | Verified state, mobile |
| `payment-success-320.png` | 320 | Verified state, narrow phone |
| `payment-cancel-1440.png` | 1440 | Cancelled: brick X mark, neutral copy, two actions |
| `payment-cancel-768.png` | 768 | Cancelled, tablet |
| `payment-cancel-390.png` | 390 | Cancelled, mobile |
| `payment-cancel-320.png` | 320 | Cancelled, narrow phone |

Failure states (`missing session_id`, 400, 403, 409, hanging request) were
exercised through the same stub; the generic failure panel renders for all of
them. The `book` object returned by the stub (`title: "SHOULD NOT BE RENDERED"`)
was confirmed absent from the DOM.

## Phase 7 Batch A — admin shell (`/admin-dashboard`, `/admin-resource`, `/admin-settings`)

Admin routes are gated behind `role === "admin"`; the screens were rendered after
setting `sessionStorage` to an admin user in the review browser. Only the shared
shell (header + sidebar) changed in this batch; page content (mock dashboard,
resource tabs, settings placeholder) is unchanged and will be handled in later
batches.

| File | Viewport | What it shows |
| --- | --- | --- |
| `admin-shell-1440.png` | 1440 | Ink header, FOLIO wordmark + Admin eyebrow, logout; Paper sidebar with active Home |
| `admin-shell-768.png` | 768 | Shell at tablet width |
| `admin-shell-390.png` | 390 | Shell stacked at phone width |
| `admin-resource-shell-1440.png` | 1440 | Shell over the then-unchanged Resource page |
| `admin-settings-shell-1440.png` | 1440 | Shell over the then-unchanged Settings page |

Logout verified: clears `sessionStorage`, dispatches `auth-change`, navigates to `/login`.

## Phase 7 Batch B — admin resource page (`/admin-resource`)

`/admin-resource` is routed only for `role === "admin"`, so the review browser
`sessionStorage` was set to an admin user. The API was a **local in-memory stub**
(Node on `127.0.0.1:5210`) plus a second dev server on `127.0.0.1:5181` with
`VITE_API_BASE_URL` overridden in its process environment. The stub answers
`/books`, `/all-users` and `/book-update/:id` and can switch between success,
empty, error, hanging and approval-failure responses. Nothing in the project,
its `.env` files or the backend was changed, no database was touched, and the
stub and dev server were stopped afterwards. Covers and avatars are generated
SVGs; names, titles and bios are stub data.

| File | Viewport | What it shows |
| --- | --- | --- |
| `resource-1440.png` | 1440 | Books tab: 4-up cards, chips, Approve actions |
| `resource-768.png` | 768 | Tablet: fixed sidebar, 2-up cards |
| `resource-390.png` | 390 | Mobile: stacked sidebar, single column |
| `resource-320.png` | 320 | Narrow phone, single column |
| `resource-users-1440.png` | 1440 | Users tab: avatars, long email wraps, bios |
| `resource-users-390.png` | 390 | Users tab on a phone |
| `resource-empty-books-1440.png` | 1440 | Empty response: "No books awaiting approval." |
| `resource-error-books-1440.png` | 1440 | Book fetch 500 → error panel, no empty state |
| `resource-empty-users-1440.png` | 1440 | Empty user response |
| `resource-error-users-1440.png` | 1440 | User fetch 500 → error panel, not an empty list |
| `resource-loading-1440.png` | 1440 | Hanging request → loading state |
| `resource-approve-success-1440.png` | 1440 | Success notice + refreshed card now Approved |
| `resource-approve-error-1440.png` | 1440 | Approval 500 → error notice, list unchanged |

Checks measured in the review browser:

- Tabs: `role="tablist"` / `role="tab"` / `role="tabpanel"`; `aria-selected`,
  `aria-controls`, `aria-labelledby` and roving `tabIndex` all resolve.
  ArrowRight, Home, End, Enter and Space move selection and focus; the focused
  tab has a 2px `rgb(185, 104, 72)` ring.
- Covers: `cover-relative.svg` → `{base}/uploads/cover-relative.svg`;
  `/uploads/edge-cover.svg` → `{base}/uploads/edge-cover.svg` (no doubled
  segment); an absolute URL stays byte-identical; empty and 404 covers show the
  placeholder. Relative avatar filenames keep the previous expression
  (`{base}//uploads/{name}` when the base URL ends in `/`) — unchanged on purpose.
- States: loading, error and empty render separately; empty copy matches exactly;
  a failed approval shows only the error notice and keeps all 8 cards and the
  Approve buttons; a successful approval shows the success notice and the first
  card flips to Approved after the refresh.
- Overflow: `document.scrollWidth <= innerWidth` and
  `main.scrollWidth <= main.clientWidth` at 320, 390, 768 and 1440 px, books and
  users panels.
- Contrast (computed from the tokens used): body/secondary text 6.28–6.51:1,
  price 5.65:1, primary action 14.32:1, success notice 7.35:1, error notice
  6.02:1, tab count 5.74:1.

## Phase 7 Batch C — admin dashboard (`/admin-dashboard`)

`/admin-dashboard` is routed only for `role === "admin"`; the review browser
`sessionStorage` was set to an admin user. No stub was needed for the dashboard
itself: the page makes no API call. The route keeps its existing 5-second
preloader, so the captures wait for `.admin-dashboard` after the preloader. The
Resource page was opened only to check navigation; its `/books` request went to
the configured production API without a real session and showed its error state,
which does not affect the navigation check. Nothing in the project, its `.env`
files or the backend was changed, and the dev server and browser were stopped
afterwards.

| File | Viewport | What it shows |
| --- | --- | --- |
| `dashboard-1440.png` | 1440 | Heading, intro, Ink Resources card + canvas Settings card |
| `dashboard-768.png` | 768 | Tablet: fixed sidebar, cards stacked full width |
| `dashboard-390.png` | 390 | Mobile: stacked sidebar, full-width cards |
| `dashboard-320.png` | 320 | Narrow phone |

Checks measured in the review browser:

- DOM: no `Total Number of …` KPI headings, no `100+`, zero `.recharts-*`
  nodes, no devtools element. Built bundle contains no `recharts` string.
- Content: `Dashboard`, the approved introduction, `Manage resources` →
  `/admin-resource`, `Settings` → `/admin-settings`, and both approved
  descriptions.
- Navigation: clicking each card lands on `/admin-resource` (heading "Books and
  members") and `/admin-settings` (Batch D placeholder) with the shell intact.
- Keyboard: Tab order is header wordmark → Logout → Home → All Books → Settings →
  Resources card → Settings card; the focused card shows a 2px
  `rgb(185, 104, 72)` ring at 3px offset.
- Shell: header wordmark/label, sidebar and its three links unchanged; Home has
  `aria-current="page"` on this route.
- Overflow: `document.scrollWidth <= innerWidth` and
  `main.scrollWidth <= main.clientWidth` at 1440, 768, 390 and 320 px.
- Contrast (computed from the tokens used): primary card title 14.32:1, primary
  card body 9.23:1, primary eyebrow 12.42:1, secondary body 6.51:1, secondary
  action 5.65:1, page introduction 6.28:1.

## Phase 7 Batch D — admin settings (`/admin-settings`)

`/admin-settings` is routed only for `role === "admin"`; the review browser
`sessionStorage` was set to an admin user. The page makes no API call, so no stub
was needed. The browser profile, dev server and screenshots are temporary and
were stopped/kept as noted below.

| File | Viewport | What it shows |
| --- | --- | --- |
| `settings-1440.png` | 1440 | Masthead, 672 × 192 px empty panel |
| `settings-768.png` | 768 | Tablet: fixed sidebar, 464 px panel |
| `settings-390.png` | 390 | Mobile: stacked sidebar, full-width panel |
| `settings-320.png` | 320 | Narrow phone, 280 px panel |

Checks measured in the review browser:

- Content: heading text is exactly `Settings`; message text is exactly
  `Administrative settings aren't available yet.` The old `settings content`
  string is gone from the source and the built bundle.
- No functionality: zero links, buttons, inputs, selects, textareas, forms,
  `role="button"` or `contenteditable` elements inside the page content. The
  only button on the screen is the existing header Logout.
- Shell: header wordmark/label, sidebar and its three links unchanged; the
  Settings link carries `aria-current="page"` on this route.
- Keyboard: Tab order is wordmark → Logout → Home → All Books → Settings →
  footer links; there is no focusable page content, as intended. The focused
  sidebar link shows a 2 px `rgb(185, 104, 72)` ring at 2 px offset.
- Overflow: `document.scrollWidth <= innerWidth` and
  `main.scrollWidth <= main.clientWidth` at 1440, 768, 390 and 320 px. Panel
  widths: 672 / 464 / 350 / 280 px.
- Contrast: message ink on canvas 14.83:1, eyebrow 5.45:1. The panel border is a
  decorative 1 px hairline, not a control boundary.
- Guard: with an empty session the same route renders the project 404 page, not
  the admin page, so the admin guard still applies.

## Phase 7 Batch E — admin cleanup and regression pass

Environment: dev server on 5183 with `VITE_API_BASE_URL=http://127.0.0.1:5210/`
(the trailing slash is intentional: it exposes any doubled slash) and a local
stub on 5210 serving 4 books, 5 users, an approval failure case (book `b4`),
PNGs for `/uploads/*`, and an empty variant for the empty-state check. Admin
`sessionStorage` was set in the review browser. Stub, browser profile, dev
server and screenshots' temporary files were removed after the pass; no project
file, `.env`, API service or backend file was changed.

| File | Viewport | What it shows |
| --- | --- | --- |
| `dashboard-final-{1440,768,390,320}.png` | 4 widths | Shell alignment + dashboard |
| `resource-final-{1440,768,390,320}.png` | 4 widths | Books tab after cleanup |
| `settings-final-{1440,768,390,320}.png` | 4 widths | Settings empty state |
| `resource-users-final-{1440,390}.png` | 1440, 390 | Users tab with normalized avatars + fallback |
| `resource-approval-success-final.png` | 1440 | Success notice after approval + refresh |
| `resource-approval-error-final.png` | 1440 | Failure notice, list unchanged |
| `resource-empty-final-1440.png` | 1440 | Empty books message |
| `resource-error-final-1440.png` | 1440 | Load-failure panel |

### Header alignment

Measured `getBoundingClientRect()` for the wordmark and Logout against the page
content box (`h1` left edge, inner right edge minus padding):

| Width | Logo left | Content left | Logout right | Content right | Delta |
| --- | --- | --- | --- | --- | --- |
| 1440 | 304 | 304 | 1376 | 1376 | 0 px |
| 768 | 272 | 272 | 736 | 736 | 0 px |
| 390 | 20 | 20 | 370 | 370 | 0 px |
| 320 | 20 | 20 | 300 | 300 | 0 px |

Same values on Dashboard, Resource and Settings. Header height stays 69 px at
all four widths; social icons `display: flex` at 768/1440 and `none` at
390/320. No horizontal overflow on any page at any width.

### Avatar URL normalization

| Input `picture` | Resolved `src` |
| --- | --- |
| `avatar.jpg` (sidebar, 5 users) | `http://127.0.0.1:5210/uploads/avatar.jpg` |
| `/uploads/avatar.jpg` | `http://127.0.0.1:5210/uploads/avatar.jpg` |
| `uploads/avatar.jpg` | `http://127.0.0.1:5210/uploads/avatar.jpg` |
| `http://127.0.0.1:5210/uploads/avatar.jpg` | unchanged |
| no picture (Kabir Shah) | no `<img>`; user icon fallback |

The sidebar image loaded (`complete: true`). Book covers kept their own
resolver: relative `cover.jpg` and `/uploads/cover.jpg` both resolved to one
`/uploads/` segment, an absolute URL stayed unchanged, and an empty cover showed
the placeholder.

### Resource regression

- Tabs: `role="tablist"` labelled "Resource sections"; both tabs have
  `aria-controls`; the visible panel is `role="tabpanel"` with
  `aria-labelledby` and the other is `hidden`. Counts are `aria-hidden`.
- Keyboard (real key events): ArrowRight moves focus to Users and selects it;
  Home selects Books; End selects Users; Enter on a programmatically focused
  inactive tab selects it; Space selects Books. Tab reaches only the selected
  tab (one stop), then the Approve button.
- Focus: 2 px `rgb(185, 104, 72)` outline on the tab, sidebar link and header
  button when reached by Tab.
- Approval success: notice "Book approved. The list has been refreshed."
  (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`), the card flips
  to the Approved chip and one Approve button remains. Approval failure: "The
  book could not be approved. Nothing changed — please try again." and the card
  stays pending.
- Empty state: "No books awaiting approval." and "No users found." with their
  supporting lines. Load failure: panel with `role="alert"`, "Books could not be
  loaded".
- Reduced motion (emulated `prefers-reduced-motion: reduce`): tab, sidebar-link
  and header-button transition durations are `0s`; Dashboard card lift is
disabled by its own media block (code inspection).

### Dashboard and Settings regression

- Dashboard: 0 Recharts nodes, no `Total Number of …` text, no `100+`; cards
  link to `/admin-resource` and `/admin-settings` and both navigate with the
  shell intact.
- Settings: h1 `Settings`, message `Administrative settings aren't available
  yet.`, 0 page controls.

### Lint

- Admin files (`npx eslint src/admin`): 0 errors, 0 warnings.
- Project (`npm run lint`): 7 errors, none in admin files:
  `RouterGuardContext.jsx` (unused React, react-refresh, set-state-in-effect),
  `SearchContext.jsx` (unused React, react-refresh), `Contact.jsx` (unused
  React, unused `faPaperPlane`). Out of scope for this batch.

## Phase 2 — homepage

| File | Viewport | What it shows |
| --- | --- | --- |
| `final-1440.png` | 1440 × 3092 | Full homepage, desktop |
| `final-1280.png` | 1280 × 3092 | Full homepage, laptop |
| `final-768.png` | 768 × 4457 | Full homepage, tablet |
| `final-390.png` | 390 × 4777 | Full homepage, mobile |
| `final-1440-nofont.png` | 1440 | Same page with `fonts.googleapis.com` and `fonts.gstatic.com` blocked — Georgia / system sans fallback |
| `contact-1440.png` | 1440 × 1347 | `/contact`, shared header and footer |
| `contact-390.png` | 390 × 2570 | `/contact`, mobile |
| `preloader-1440.png` | 1440 | Preloader frame (5 s load state) |

Notes:

- Screenshots are still frames: hover lifts, the homepage float animation and the
  collection skeleton pulse are not visible in them.
- Remote cover images come from Open Library and occasionally need a second
  request; a blank Paper block means the cover had not loaded when the frame was
  taken, not a layout fault.
- Contact page body copy is still the pre-redesign content — that page is out of
  scope until its own phase. Only the shared header/footer/preloader were checked.
