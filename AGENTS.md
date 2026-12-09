# AGENTS.md — FOLIO (Bookstore) Project Instructions

This file is the operating contract for any human or AI agent working in this
repository. Read it before touching code. It describes what the project is, how
it is organized, and the rules that keep the FOLIO redesign from breaking a
working application.

---

## 1. Project overview

This repository contains an **existing, working full-stack bookstore
application** that is being prepared for a major **frontend UI/UX redesign**
under the new brand identity **FOLIO**.

Product facts verified from source:

- It is a **peer-to-peer used-book marketplace**, not a traditional retail store
  with centralized stock.
- Any signed-in user can list a book for sale (with up to 3 uploaded photos and
  an optional cover image URL).
- Listed books start with status `pending` and must be **approved by an admin**
  before other users can see them in the collection.
- A buyer purchases a single book through **Stripe Checkout**; on success the
  book's status becomes `sold` and the buyer is recorded on the book document.
- There is **no cart and no wishlist** in the current implementation. Purchases
  are one book at a time from the book detail page.
- Administrative features: approve book listings, view all books, view all
  regular users.

Brand direction for the redesign:

- **Brand:** FOLIO
- **Tagline:** Discover stories. Find your next chapter.
- **Personality:** Premium Editorial

Documentation lives in `docs/`:

| Document | Purpose |
| --- | --- |
| `docs/BRAND_GUIDELINES.md` | FOLIO identity, palette, typography direction, imagery, tone |
| `docs/DESIGN_SYSTEM.md` | Proposed UI system; separates proposed from already-implemented |
| `docs/PROJECT_ARCHITECTURE.md` | Verified architecture: folders, routes, models, API contracts |
| `docs/REDESIGN_PLAN.md` | Phased roadmap with status tracking |
| `docs/CHANGELOG.md` | Chronological record of significant project changes |

---

## 2. Technology stack (verified from `package.json` and source)

Frontend — `bookstore-app/`

- React `19.2.x` with JSX (plain JavaScript, **no TypeScript**)
- Vite `8.3.x` (`vite.config.js` with `@vitejs/plugin-react` and `@tailwindcss/vite`)
- Tailwind CSS `4.3.x` (CSS-first config via `@import "tailwindcss"`; no `tailwind.config.js` exists)
- React Router DOM `7.18.x` (source imports from both `react-router` and `react-router-dom`)
- Axios `1.20.x`
- Formik `2.4.x` + Yup `1.7.x` (auth form only)
- React Toastify `11.x`
- Font Awesome 7 via `@fortawesome/react-fontawesome`
- Recharts `3.x` + `@recharts/devtools` (admin dashboard only)
- `@react-oauth/google` + `jwt-decode` (Google sign-in)
- `@emailjs/browser` (contact form email)
- ESLint 10 flat config (`eslint.config.js`)

Backend — `bookstore-app-server/`

- Node.js + Express `5.2.x` (CommonJS, `require`)
- Mongoose `9.x` on MongoDB
- `bcrypt` (password hashing), `jsonwebtoken` (JWT auth)
- `multer` (disk uploads to `uploads/`)
- `stripe` (Checkout Sessions)
- `@google/generative-ai` (AI-generated book abstracts)
- `cors`, `dotenv`

Tooling: npm with `package-lock.json` in both packages. No monorepo tooling, no
workspaces, no CI configuration, no test runner in either package.

---

## 3. Repository structure (do not change)

```
FullStack/
├── AGENTS.md
├── README.md
├── docs/
├── bookstore-app/          # React frontend (Vite dev server)
│   ├── index.html
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── public/
│   └── src/
│       ├── admin/          # admin components + pages
│       ├── api/            # axios instance + apiService wrapper
│       ├── assets/         # local images
│       ├── components/     # Footer, Preloader
│       ├── context/        # RouterGuardContext, SearchContext
│       ├── hooks/          # useDebounce
│       ├── pages/          # Auth, Pnf
│       ├── services/       # allApi.js — every endpoint wrapper
│       └── user/           # user components + pages
└── bookstore-app-server/   # Express backend (node index.js)
    ├── index.js
    ├── config/db.js
    ├── Controller/         # userController.js, bookController.js
    ├── middlewares/        # auth, adminAuth, multer
    ├── models/             # userModel.js, booksModel.js
    ├── Routes/routes.js
    └── uploads/            # multer disk destination (gitignored)
```

Rules:

- **Do not rename, move, split, recreate or restructure `bookstore-app/` or
  `bookstore-app-server/`.** The folder layout is fixed by project scope.
- New frontend files may be added inside existing folders (`src/components`,
  `src/user/...`, etc.) following the conventions already in place.
- `bookstore-app-server/` is frozen (see section 7).

---

## 4. Scope of the current engagement

**In scope:** frontend presentation, layout, styling, branding, component
visuals, responsive behavior, accessibility, and motion/depth treatment.

**Out of scope (must not change):**

- Any file under `bookstore-app-server/`.
- Any request/response shape, endpoint path, HTTP verb, or payload field.
- Authentication, authorization, session and role logic.
- Business rules (approval status, sold state, ownership checks).
- Backend data models, migrations, seed data.
- Folder structure, routing paths, dependency versions.

The redesign changes **how it looks and feels**, not **what it does**. Every
existing user flow must keep working exactly as it does today.

---

## 5. Coding conventions

### General

- Plain JavaScript (`.js` / `.jsx`). Do not convert files to TypeScript.
- Function components with hooks. No class components.
- Default exports for components and pages; named exports for API helpers.
- Two-space indentation, double quotes in JSX/JS (match existing files),
  semicolons present.
- File names are PascalCase for components/pages (`ViewBook.jsx`,
  `UserHeader.jsx`) and camelCase for modules (`allApi.js`,
  `axiosInstance.js`).
- No new ESLint rules that force unrelated rewrites. `npm run lint` must pass in
  `bookstore-app/`.

### React

- Keep the existing provider order in `src/main.jsx`:
  `BrowserRouter` → `GoogleOAuthProvider` → `SearchContext` → `RouterGuardContext` → `App`.
- Router imports: existing files use both packages. For new files, import from
  `react-router-dom` (the installed v7 package; `react-router` also resolves).
- Read auth state from `sessionStorage` (`token`, `user`) and listen to the
  existing `auth-change` window event. Do not introduce a second auth source of
  truth.
- Preserve `sessionStorage` key names, `user._id` usage and `user.role` values
  (`"user"`, `"admin"`).
- Keep data fetching in the existing `useEffect` + `services/allApi.js` pattern.
  Do not add React Query, SWR, Zustand, Redux or similar without approval.

### Styling

- Tailwind CSS v4 utility classes are the primary styling mechanism.
- Shared visual primitives belong in `src/index.css` (`@theme` tokens and small
  `@layer components` classes) or a new dedicated CSS file — not scattered magic
  numbers. See `docs/DESIGN_SYSTEM.md`.
- Existing `App.css` and `pages/Pnf.css` stay; extend them only when a page-level
  animation or illustration genuinely needs keyframes that Tailwind cannot
  express.
- No CSS-in-JS libraries. No component library (shadcn, MUI, Chakra, Mantine)
  unless explicitly approved.
- Use the FOLIO palette and type scale from `docs/BRAND_GUIDELINES.md`. Do not
  leave legacy `blue-900` / `indigo-600` accents behind in redesigned screens.

---

## 6. Frontend development rules

1. **Preserve behavior first.** Before restyling a page, list every piece of
   logic it owns (state, API calls, validation, navigation, toasts, guards) and
   carry it over unchanged.
2. **Do not touch `src/services/allApi.js` or `src/api/*`** except for purely
   cosmetic changes that cannot alter requests. URL strings, verbs, payloads and
   header behavior are contracts.
3. **Do not change route paths** in `src/App.jsx`. Paths used by the backend
   redirects (`/success`, `/cancel`) and deep links (`/view/:id/book`,
   `/profile/:id`, `/admin-*`) are load-bearing.
4. **Do not change the conditional rendering of routes by `role`.** It is the
   only client-side authorization boundary.
5. **Preserve form contracts.** Auth uses Formik + Yup with specific field names
   (`username`, `email`, `password`) and a `register` prop. Profile/book forms
   build `FormData` with exact field names (`uploadImages`, `picture`,
   `CoverImageUrl`, `discountPrice`, `abstract`, ...). Backend destructures
   these names literally.
6. **Preserve loading, empty, error and success states.** They exist today for
   uploaded books, purchases, payment verification and the collection login
   gate. Redesigning them means restyling them, not deleting them.
7. **Keep accessibility improvements cumulative, not regressive.** Existing
   `aria-*` attributes, `role="dialog"`, `aria-modal`, `sr-only` labels and
   `prefers-reduced-motion` blocks must survive a redesign. New decorative
   elements need `aria-hidden="true"`.
8. **Depth and motion:** implement 3D/parallax/layered effects with CSS
   (transforms, gradients, `box-shadow`, `perspective`, `backdrop-filter`,
   `@keyframes`) before considering any library. All non-essential motion must be
   disabled under `@media (prefers-reduced-motion: reduce)`.
9. **Images:** reuse the existing local assets in `src/assets/` and
   `public/`. Do not hotlink third-party images in new work; the current code has
   a few hotlinked logos/testimonials and those are tracked as cleanup items, not
   patterns to copy.
10. **No text/copy invented as product fact.** Placeholder marketing copy such
    as "New Arrivals", "Testimonials", "FEATURED AUTHORS" exists today. If brand
    copy is required, use the FOLIO voice in `docs/BRAND_GUIDELINES.md` and keep
    it factual about what the app does.

---

## 7. Backend protection rules

The backend is **completely frozen** for this engagement.

- Do not edit, reformat, "clean up", lint, refactor or add comments to any file
  in `bookstore-app-server/`.
- Do not change `Routes/routes.js`, controllers, middlewares, models, `index.js`
  or `config/db.js`.
- Do not add, remove or rename endpoints, parameters, fields, status codes or
  error messages.
- Do not add migrations, seed scripts, indexes or schema fields.
- Do not change CORS, JWT, multer, Stripe or Gemini configuration.
- Do not modify `uploads/` contents or `.env` files.
- Do not "fix" backend security or robustness issues discovered during the
  redesign. **Document them** in `docs/PROJECT_ARCHITECTURE.md` (Known risks) and
  raise them for a separate, approved backend workstream.
- Never start the backend against production data to test UI changes without
  explicit approval.

If a redesign idea genuinely requires a backend change, stop and propose it
instead of implementing it. The answer to "the API doesn't return X" is a UI
that works with what the API returns.

---

## 8. API integration rules

- All HTTP goes through `src/api/axiosInstance.js` (base URL, timeout, token
  interceptor) and `src/api/apiService.js`.
- Endpoint helpers live in `src/services/allApi.js`. Add a helper there if a new
  call is truly needed — but the redesign should need none, because every
  current screen's data already has a helper.
- `apiService` **returns** error objects instead of throwing (it catches and
  returns). Callers therefore check `res.status` / `res.response?.data`. Keep
  that contract when touching call sites; do not convert screens to
  `try/catch`-only without preserving the existing error messaging.
- The axios request interceptor skips the token for exactly `/login`,
  `/register`, `/google-login`. Do not alter that list or its matching logic
  (it compares against the relative `config.url` strings used by the helpers).
- Uploaded images are served as `{baseURL}/uploads/{filename}`. Cover images may
  be absolute URLs (`CoverImageUrl`). Preserve both resolution paths and the
  `startsWith("http")` checks.
- Error payloads are inconsistent by design: some endpoints return a JSON string
  (`"Invalid Password"`), others `{ message }`. Error UI must handle both, as the
  current screens do.
- Environment variables are documented in `.env.example` files; do not add new
  ones for styling work.

---

## 9. Dependency installation rules

**No new dependencies without explicit, recorded approval.**

Before proposing a package, you must state: what it does, why CSS/React cannot
do it, the bundle-size cost, the maintenance risk, and the exact files it would
touch. Approval then goes into `docs/CHANGELOG.md`.

Specifically:

- **No 3D libraries** (three.js, `@react-three/fiber`, `@react-three/drei`,
  spline, Babylon) for the current brief. Depth must be built with CSS first.
- **No animation libraries** (framer-motion, GSAP, Lottie) as a first move.
  Revisit only if a specific approved effect is not achievable with CSS and the
  trade-off is accepted.
- **No UI kits, icon packs, font packages or CSS frameworks additions.** Fonts
  are loaded via the existing Google Fonts `@import` in `src/index.css` or
  self-hosted files committed to `public/`.
- **No testing frameworks** added speculatively (see section 10).
- Never run `npm install <pkg>` in `bookstore-app-server/`. Never run
  `npm install` with no arguments in a way that rewrites a lockfile outside an
  approved task; preserve `package-lock.json` when it is unrelated to the task.

---

## 10. Testing requirements

Current reality (verified): there is **no test infrastructure**.

- `bookstore-app-server/package.json` has `"test": "echo \"Error: no test specified\" && exit 1"`.
- `bookstore-app/` has no test runner, no test files, no setup file.

Therefore the required verification for a UI change is:

1. `cd bookstore-app && npm run lint` — must pass with no new warnings or errors.
2. `cd bookstore-app && npm run build` — must succeed.
3. Manual smoke test of the affected flow(s) with the dev server
   (`cd bookstore-app && npm run dev`), because routes depend on auth state:
   - signed out: `/`, `/all-books` (login gate), `/login`, `/signup`, `/contact`, 404
   - signed in as user: `/all-books`, `/view/:id/book`, `/profile/:id`
     (Sell Book / Book Status / Purchase Status tabs), `/success`, `/cancel`
   - signed in as admin: `/admin-dashboard`, `/admin-resource`, `/admin-settings`
4. Check both a narrow viewport (~375 px) and a desktop viewport (~1440 px) for
   any layout change, plus keyboard focus order on interactive elements.

Do not add automated tests unless the user asks for them. When tests are added
later, document the command in this file and in `docs/REDESIGN_PLAN.md`.

Report what was actually run. If a flow could not be exercised (no backend, no
credentials, no admin account), say so rather than implying it passed.

---

## 11. Git and change-management rules

- Work in small, reviewable increments; one redesign phase or one screen per
  branch/PR where practical.
- Never commit `.env`, `.env.local`, `.env.development.local`, `node_modules/`,
  `dist/`, or `bookstore-app-server/uploads/*`.
- Do not commit unrelated formatting churn. A styling change must not reformat
  logic.
- Commit messages: short imperative subject describing intent, e.g.
  `Redesign book card with FOLIO editorial styling`. Body explains **why** when
  the change is not obvious.
- Do not `git push`, force-push, reset, rebase shared branches, tag releases or
  deploy without explicit instruction.
- Do not delete files or folders without explicit instruction.
- Update `docs/CHANGELOG.md` for any change that alters behavior, structure,
  dependencies or documentation. Use the existing entry format.
- Update `docs/REDESIGN_PLAN.md` status for the phase you worked on, and add any
  new blockers.
- Before starting work, check `git status` so pre-existing modifications are not
  mistaken for yours and are not bundled into your commit.

---

## 12. Inspect before you modify (mandatory protocol)

For every task, before writing code:

1. Read `docs/PROJECT_ARCHITECTURE.md` for the relevant route and data contract.
2. Read the actual file(s) you will change, end to end. Files are small; do not
   guess at their contents.
3. Read the endpoint helper(s) the screen uses in `src/services/allApi.js` and,
   when response shape matters, the corresponding controller in
   `bookstore-app-server/Controller/` — **read only, never edit**.
4. Read the components the screen composes (`UserHeader`, `Footer`,
   `Sidebar`, ...) so a shared change is not duplicated locally.
5. Search for other usages of any class, component or copy string you intend to
   change (`src/` for class names, route paths for links).
6. Confirm which states and edge cases the screen already handles (empty,
   loading, error, sold, pending, logged-out, admin).
7. Only then implement.

If the source contradicts this documentation, **the source wins**. Fix the
documentation in the same change and note it in `docs/CHANGELOG.md`.

---

## 13. Avoid unnecessary rewrites

- Prefer targeted edits to whole-file rewrites.
- Do not reimplement working logic (auth, payments, fetching, validation) to
  make styling easier.
- Do not extract a shared component until it is needed in **three** places, and
  never in the same change that first introduces a new visual style.
- Do not introduce design-token indirection for one-off values; add a token when
  the value is reused.
- Do not rename existing files, components, props or CSS classes for taste.
  Component renames touch imports, routes and documentation for no user-visible
  gain.
- Do not "improve" copy, add features, add pages, add states, or add empty
  scaffolding that the request did not ask for.
- If a screen is already close to the target design, restyle it rather than
  rebuilding it.

---

## 14. Quick reference for common traps

- `Footer` renders globally in `App.jsx`, including on auth, 404 and admin
  screens. Any redesign must decide its placement deliberately, not accidentally.
- `App.jsx` shows `Preloader` for the first 5 seconds on `/` and
  `/admin-dashboard`, and its `useEffect` has no dependency array (it re-runs on
  every render). The preloader currently loads a remote GIF. Treat as a redesign
  target, not a feature to preserve literally.
- `AllBooks` renders a login gate itself when no token is present, while the API
  also requires auth. Both layers are intentional today.
- `Profile` is a single page hosting three tabs (sell form, listed books,
  purchases) plus the edit-profile modal. It is the most state-heavy screen.
- The admin dashboard charts use mock data (`generateMockData`) and hardcoded
  "100+" figures. Do not present them as real metrics in the redesign without
  approval; visual restyling only.
- `pages/Pnf.css` already establishes a warm editorial palette
  (`#faf8f3`/`#29251f`/`#c6873d`/`#53746a`) and a layered paper-and-shadow book
  illustration. It is the closest existing precedent for the FOLIO direction.
