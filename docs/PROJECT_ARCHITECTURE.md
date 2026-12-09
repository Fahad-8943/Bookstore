# FOLIO — Project Architecture

Status: **Verified audit of the existing application.** No application code was
modified to produce this document.

Every statement below was read from source in this repository. Anything that could
not be verified is explicitly marked **[Uncertain]**. The redesign is frontend-only
(`docs/REDESIGN_PLAN.md`, `AGENTS.md` §4); this document exists so that the
frontend can be restyled without changing any contract it depends on.

---

## 1. System overview

```
Browser
  │
  ├── bookstore-app  (React 19 SPA, Vite dev server / static build)
  │        │
  │        └── HTTPS + JSON / multipart, Authorization: Bearer <JWT>
  │                 │
  └─────────────────┴──> bookstore-app-server (Express 5, CommonJS)
                            │
                            ├── MongoDB (Mongoose 9)   — users, books
                            ├── Stripe Checkout           — single-book payment
                            ├── Google Generative AI      — book abstract text
                            ├── Google OAuth 2.0          — client-side sign-in
                            ├── EmailJS                   — contact form email (browser → EmailJS)
                            └── ./uploads                 — multer local disk storage
```

There is no monorepo tooling, no shared package and no build coupling: the two
folders are independent npm projects that communicate only over HTTP.

---

## 2. Folder structure

### 2.1 Frontend — `bookstore-app/`

```
bookstore-app/
├── .env.example                 # VITE_SERVICE_ID / VITE_TEMPLATE_ID / VITE_PUBLIC_KEY
├── .env.local                   # present, gitignored (not read)
├── .env.development.local       # present, gitignored (not read)
├── index.html                   # <title>bookstore-app</title>, #root, favicon.svg
├── vite.config.js               # react() + tailwindcss() plugins only
├── eslint.config.js             # flat config: js.recommended, react-hooks, react-refresh
├── package.json / package-lock.json
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── dist/                        # committed build output present on disk (gitignored)
└── src/
    ├── main.jsx                 # providers + createRoot
    ├── App.jsx                  # all routes, preloader state, global Footer, Toasts
    ├── index.css                # Google Fonts @import + @import "tailwindcss" + * { font-family: Lato }
    ├── App.css                  # payment result keyframes + reduced-motion overrides
    ├── api/
    │   ├── axiosInstance.js     # baseURL, 10s timeout, request/response interceptors
    │   └── apiService.js        # generic (method, url, body, headers) → axios; returns errors
    ├── services/
    │   └── allApi.js            # 17 endpoint helpers (the entire API surface)
    ├── context/
    │   ├── RouterGuardContext.jsx  # role + authorizedUser from sessionStorage
    │   └── SearchContext.jsx       # searchKey shared between Home and AllBooks
    ├── hooks/
    │   └── useDebounce.js       # generic debounce (500 ms used for title → AI abstract)
    ├── components/
    │   ├── Footer.jsx           # global footer
    │   └── Preloader.jsx        # remote GIF preloader
    ├── pages/
    │   ├── Auth.jsx             # login + register in one component (register prop)
    │   ├── Pnf.jsx              # 404 page
    │   └── Pnf.css              # 404 illustration + animation styles
    ├── user/
    │   ├── components/
    │   │   ├── UserHeader.jsx   # public/user header with profile menu
    │   │   └── EditProfile.jsx  # edit-profile modal
    │   └── pages/
    │       ├── Home.jsx         # hero + search, new arrivals, authors, testimonial
    │       ├── AllBooks.jsx     # collection: search + category filter + grid
    │       ├── ViewBook.jsx     # book detail + photo viewer + Buy
    │       ├── Profile.jsx      # profile, sell form, listed books, purchases
    │       ├── Contact.jsx      # contact info + EmailJS form + map
    │       ├── PaymentSuccess.jsx  # Stripe return, verifies session
    │       └── PaymentFail.jsx     # Stripe cancel return
    ├── admin/
    │   ├── components/
    │   │   ├── AdminHeader.jsx  # admin header + marquee
    │   │   └── Sidebar.jsx      # admin nav + avatar
    │   └── pages/
    │       ├── Dashboard.jsx    # mock charts (Recharts) + hardcoded KPIs
    │       ├── Resource.jsx     # book list (approve) + user list
    │       └── Settings.jsx     # placeholder ("settings content")
    └── assets/
        ├── about.jpg  background.jpg  books.jpg  hero.png  user.png
        └── react.svg  vite.svg      # unused template leftovers
```

### 2.2 Backend — `bookstore-app-server/`

```
bookstore-app-server/
├── index.js                   # dotenv, express, cors(), express.json(), router,
│                              # static /uploads, multer error handler, listen, 500 handler
├── .env.example               # PORT, DBConnectionString, JWTSECRET, STRIPEKEY
├── .env                       # present, gitignored (not read)
├── config/db.js               # mongoose.connect(process.env.DBConnectionString)
├── Routes/routes.js           # single flat router, 18 routes
├── Controller/
│   ├── userController.js      # register, login, googleLogin, userEdit, getAllUser
│   └── bookController.js      # books, payment, admin, Gemini abstract
├── middlewares/
│   ├── authMiddleware.js      # JWT verify → req.payload { userEmail, role }
│   ├── adminAuthMiddleware.js # JWT verify → requires role === "admin"
│   └── multerMiddileware.js   # disk storage ./uploads, image/* only, 5 MB limit
├── models/
│   ├── userModel.js
│   └── booksModel.js
└── uploads/                   # multer destination (contents gitignored)
```

---

## 3. Frontend routes

All routes are declared in `src/App.jsx`. Route paths are contracts and must not
change.

| Path | Component | Access | Notes |
| --- | --- | --- | --- |
| `/` | `Home` | Public | Shows `Preloader` for the first 5 seconds |
| `/login` | `Auth` | Public | `register` prop absent |
| `/signup` | `Auth register` | Public | Same component, `register` prop set |
| `/all-books` | `AllBooks` | Public route, gated in-component | Renders a login gate when no `token` in sessionStorage |
| `/contact` | `Contact` | Public | EmailJS form |
| `/success` | `PaymentSuccess` | `role === "user"` | Registered only for role `user`; reads `?session_id=` |
| `/cancel` | `PaymentFail` | `role === "user"` | Stripe cancel URL |
| `/profile/:id` | `Profile` | `role === "user"` | Tabbed: Sell Book / Book Status / Purchase Status |
| `/view/:id/book` | `ViewBook` | `role === "user"` | Book detail + photo dialog + Buy |
| `/admin-dashboard` | `Dashboard` | `role === "admin"` | `Preloader` for 5 s; mock charts |
| `/admin-resource` | `Resource` | `role === "admin"` | Book approval + user list |
| `/admin-settings` | `Settings` | `role === "admin"` | Placeholder content |
| `/*` | `Pnf` | Public | 404; CTA depends on auth state |

Important behaviors verified in `App.jsx`:

- Role-based routes are **conditionally registered**, not wrapped in a guard
  component. When the role is `""` (initial state, signed out, or after a reload
  before the effect runs) those routes do not exist, so the URL falls through to
  `Pnf`.
- `Preloader` is driven by `const [loading, setLoading] = useState(true)` with a
  `setTimeout(5000)` inside a `useEffect` **with no dependency array**, so the
  timer is scheduled on every render. `loading` is never reset to `true`.
- A single `<Footer />` and `<ToastContainer position="top-center" theme="colored" autoClose={3000} />`
  are rendered for every route, including `/login`, `/signup`, admin pages and
  404.
- `App.jsx` imports `./App.css`; `main.jsx` imports `./index.css`.

---

## 4. Frontend data flow

```
Page component
   │  useEffect / event handler
   ▼
src/services/allApi.js        ← one named export per endpoint
   │
   ▼
src/api/apiService.js         ← apiService(method, url, body, headers)
   │  wraps in { method, url, data, headers }
   ▼
src/api/axiosInstance.js      ← baseURL, 10 s timeout, Bearer token, status logging
```

Key properties (verified):

- `apiService` **catches** axios errors and returns the error object. Every caller
  therefore inspects `res.status` and `res.response?.data` rather than relying on
  `try/catch`.
- The request interceptor adds `Authorization: Bearer <sessionStorage.token>`
  unless `config.url` is exactly `/login`, `/register` or `/google-login`.
- The response interceptor only `console.log`s status classes (401, 404, 409,
  500). It performs **no** logout, redirect or toast.
- `baseURL` = `import.meta.env.VITE_API_BASE_URL` or the hardcoded fallback
  `https://bookstore-mk5n.onrender.com/`. **[Uncertain]** whether `.env.local` /
  `.env.development.local` override this locally — both files exist but were not
  read (gitignored secrets).
- Uploaded images resolve as `${axiosInstance.defaults.baseURL}/uploads/${filename}`
  in `UserHeader`, `Profile`, `ViewBook`, `EditProfile`, `Sidebar`, `Resource`;
  `CoverImageUrl` is used directly when present.

State management: React local state + two contexts (`searchContext`,
`routerContext`) + `sessionStorage`. No Redux/Zustand/React Query.

`sessionStorage` keys (contracts):

| Key | Content | Written by |
| --- | --- | --- |
| `token` | JWT string | `Auth.jsx` (login + Google) |
| `user` | JSON `user` document from API | `Auth.jsx`, `Profile.jsx` (after profile save) |

Custom DOM event `auth-change` is dispatched on login, logout and profile save so
`UserHeader`, `Profile` and `Sidebar` re-read `sessionStorage`.

---

## 5. Backend routes and API contracts

Base local URL: `http://localhost:${PORT}` (`.env.example` suggests `3000`).
Multipart routes accept `multipart/form-data`; all others JSON.

### 5.1 Authentication (public)

| Method | Path | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| POST | `/register` | `{ username, email, password }` | `200` full user doc (including `password` hash) | `409` string `"User already exist!. Please Login"` |
| POST | `/login` | `{ email, password }` | `200 { user, token }` (user includes `password` hash) | `404` string `"Invalid Password"`; `409` string `"invalid Email ...Please Register "` |
| POST | `/google-login` | `{ username, email, password, picture }` | `200 { user, token }`; creates the user if new (hashes the supplied password) | none handled explicitly |

Notes: JWT payload is `{ userEmail, role }`, signed with `JWTSECRET`, **with no
expiry**. Login error semantics are inverted relative to HTTP convention (wrong
password → 404, unknown email → 409).

### 5.2 Profile

| Method | Path | Auth | Body | Success | Errors |
| --- | --- | --- | --- | --- | --- |
| PUT | `/user/edit/:id` | Bearer | `multipart/form-data`: `username`, `bio`, optional `password`, optional `picture` file | `200` user doc with `password` removed | `400` missing username; `404` user not found or id mismatch; `500` generic |

The controller requires `req.payload.userEmail` to resolve to a user whose `_id`
equals `:id`, so a user can only edit their own profile. Upload is handled by
multer (`picture` field, image only, 5 MB).

### 5.3 Books (authenticated)

| Method | Path | Auth | Input | Success | Errors / behavior |
| --- | --- | --- | --- | --- | --- |
| GET | `/home-books` | **Public** | — | `200` array of latest 4 books (`sort({ _id: -1 }).limit(4)`) | No status filter — may include pending/sold |
| GET | `/all-books?search=` | Bearer | query `search` | `200` array where `sellerEmail != current user` and `title` matches case-insensitive regex | Unescaped regex from user input |
| POST | `/add-book` | Bearer | `multipart/form-data`: `title`, `author`, `publisher`, `language`, `isbn`, `category`, `abstract`, `pages`, `price`, `discountPrice`, `CoverImageUrl`, `uploadImages` (≤ 3 files) | `200` created book (`status: "pending"`, `sellerEmail` from JWT) | `409` string if same `title` + `sellerEmail` exists |
| GET | `/user-books` | Bearer | — | `200` books where `sellerEmail === current user` | — |
| GET | `/bought-books` | Bearer | — | `200` books where `buyerEmail === current user` | — |
| GET | `/single-book/:id` | Bearer | — | `200` book doc | No `404` for missing id (returns `null` with 200) |
| DELETE | `/remove-book/:id` | Bearer | — | `200 { message }` | `400` invalid id; `404` not found or not owner |
| POST | `/books-ai` | Bearer | `{ title }` | `200 { success: true, content }` | Gemini errors unhandled (Express 5 rejects → 500) |

### 5.4 Payment

| Method | Path | Auth | Input | Success | Errors |
| --- | --- | --- | --- | --- | --- |
| GET | `/make-payment/:id` | Bearer | — | `200 { checkoutURL }` (Stripe Checkout Session URL) | `400` invalid id / invalid price; `403` own book; `404` book missing; `409` already sold |
| POST | `/verify-payment` | Bearer | `{ sessionId }` | `200 { message: "Payment verified.", book }` | `400` invalid/missing session or unpaid; `403` session belongs to another user; `409` no longer available |

Verified payment behavior:

- Amount = `Math.round(Number(discountPrice ?? price) * 100)`, currency `inr`,
  quantity 1, `mode: "payment"`.
- Metadata carries `bookId` and `buyerEmail`.
- `success_url` = `${CLIENT_URL || "https://bookstore-murex-iota.vercel.app"}/success?session_id={CHECKOUT_SESSION_ID}`,
  `cancel_url` = `.../cancel`. `CLIENT_URL` is not present in `.env.example`.
- Verification re-checks `payment_status === "paid"`, `mode === "payment"`,
  metadata presence, and that the session's `buyerEmail` equals the JWT user.
  Then atomically sets `status: "sold"`, `buyerEmail` where `status != "sold"`,
  and tolerates a replayed verification for the same buyer.
- **No Stripe webhook** exists; a user who pays and closes the tab before the
  redirect leaves the book unsold.

### 5.5 Admin

| Method | Path | Auth | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/books` | admin | `200` all books | `401` |
| PUT | `/book-update/:id` | admin | `200` updated book with `status: "approved"` | `400` invalid id; `404` missing; `409` sold book |
| GET | `/all-users` | admin | `200` users with `role: "user"`, `password` excluded | `401` |

### 5.6 Miscellaneous and static

- `GET /` and `POST /` are registered in `index.js` **after** `server.listen`
  (works, unusual ordering) and return an HTML/plain string.
- `express.static("./uploads")` serves uploaded files at `/uploads/*`.
- `cors()` is applied with **no options** (all origins).
- A 4-argument error handler maps `MulterError` (`LIMIT_FILE_SIZE` → "Profile
  picture must be 5 MB or smaller.") and non-image uploads to `400`; a second
  4-argument handler returns `500` with the raw error message. Ordering means the
  first handler runs first for multer errors.

---

## 6. Database models

MongoDB via Mongoose. **No `timestamps: true`** on either schema, so documents
have no `createdAt`/`updatedAt`; "newest" is inferred from `_id` ordering.

### 6.1 `users`

| Field | Type | Constraints |
| --- | --- | --- |
| `_id` | ObjectId | generated |
| `username` | String | required |
| `email` | String | required, unique |
| `password` | String | required, bcrypt hash (10 rounds) |
| `picture` | String | default `""`; either a filename in `uploads/` or an absolute URL (Google avatar) |
| `bio` | String | default `""` |
| `role` | String | default `"user"`; `"admin"` for administrators |
| `__v` | Number | Mongoose version key |

### 6.2 `books`

| Field | Type | Constraints |
| --- | --- | --- |
| `_id` | ObjectId | generated |
| `title` | String | required, trimmed |
| `author` | String | required, trimmed |
| `publisher` | String | default `""` |
| `language` | String | default `""` |
| `isbn` | String | default `""` |
| `category` | String | default `""` (free text, used as filter key) |
| `abstract` | String | default `""` |
| `pages` | Number | min 1 (optional) |
| `price` | Number | required, min 0 |
| `discountPrice` | Number | min 0 (optional) |
| `CoverImageUrl` | String | default `""` (absolute URL) |
| `status` | String | enum `pending` \| `approved` \| `rejected` \| `sold`, default `pending` |
| `sellerEmail` | String | required, trimmed, lowercased |
| `uploadImages` | Array | required (array of filenames on disk) |
| `buyerEmail` | String | default `""` |

Note the field-name inconsistency that the frontend must keep matching:
`CoverImageUrl` is PascalCase, everything else is camelCase.

---

## 7. Authentication and authorization flow

### 7.1 Credentials sign-in

1. `Auth.jsx` validates with Formik + Yup (`username` ≥ 3 — register only,
   `email` valid, `password` ≥ 3).
2. `loginAPI` → `POST /login`.
3. On `200`: `sessionStorage.setItem("user", JSON.stringify(user))` and
   `setItem("token", token)`; `setAuthorizedUser(true)`, `setRole(role)`;
   dispatch `auth-change`; navigate to `/admin-dashboard` for `admin`, otherwise
   `/`.
4. On failure: toast with `response.data` (string or `.message`).

Registration auto-fills `username: "demo"` as the initial Formik value and, on
success, navigates to `/login`. It does not sign the user in.

The confirm-password field on the register form is **not** validated or submitted
(no Formik binding).

### 7.2 Google sign-in

1. `GoogleOAuthProvider` wraps the app in `main.jsx` with a **hardcoded client
   ID**.
2. `<GoogleLogin useOneTap theme="outline" .../>` returns a credential.
3. `jwtDecode` extracts `name`, `email`, `picture`; the app posts them to
   `/google-login` with `password: "googlepassword"`.
4. Server verifies only the email's existence in the database — the Google token
   is not validated server-side.

### 7.3 Session and authorization boundaries

- Token lives in **`sessionStorage`** (cleared when the tab closes). The full
  `user` document — including the bcrypt `password` hash returned by the API — is
  stored alongside it.
- Client-side authorization is route registration by `role` plus the
  `AllBooks` token gate. There is no route guard component and no redirect-on-401.
- Server-side authorization is two middlewares: `authMiddleware` (valid JWT →
  `req.payload`) and `adminAuthMiddleware` (valid JWT and `role === "admin"`).
- Logout: remove `user` and `token`, dispatch `auth-change`, navigate (`/` from
  the user header, `/login` from the admin header).
- The JWT has no `expiresIn`, so tokens do not expire on their own.

---

## 8. External integrations

| Integration | Where | Purpose | Config |
| --- | --- | --- | --- |
| MongoDB (Atlas-style URI) | `config/db.js` | Primary datastore | `DBConnectionString` |
| Stripe Checkout | `bookController.js` | Single-book payment (hosted page) | `STRIPEKEY` (secret) |
| Google Generative AI | `bookController.js` | Auto-drafts a book abstract from the title (`model: "gemini-3.5-flash"`) | `GEMINI_API` |
| Google OAuth 2.0 | `main.jsx`, `Auth.jsx` | Client-side Google sign-in | Hardcoded client ID in `main.jsx` |
| EmailJS | `Contact.jsx` | Sends the contact form (browser → EmailJS) | `VITE_SERVICE_ID`, `VITE_TEMPLATE_ID`, `VITE_PUBLIC_KEY` |
| Google Maps embed | `Contact.jsx` | Location iframe (Kozhikode) | none |
| Font Awesome | components | Icons | npm packages |
| Google Fonts | `index.css` `@import` | Lato + Luckiest Guy, Pacifico, Moirai One, Sekuya, Wallpoet | none |
| External image hosts | `UserHeader`, `AdminHeader`, `Sidebar` (`logo.png` on a Vercel domain), `Preloader` (Dribbble GIF), `Home` (LinkedIn testimonial photo) | Branding / decoration | none |

**[Uncertain]** The Gemini model identifier `gemini-3.5-flash` is exactly as
written in source; whether it resolves for the configured API key was not tested
(no backend calls were made during this audit).

**[Uncertain]** The deployed backend at `https://bookstore-mk5n.onrender.com/`
and the Stripe `CLIENT_URL` default `https://bookstore-murex-iota.vercel.app/`
appear to be live deployments referenced in code. Their current availability and
configuration were not verified.

---

## 9. Dependencies (exact top-level lists)

Frontend `dependencies`: `@emailjs/browser ^5.0.3`, `@fortawesome/fontawesome-svg-core ^7.3.1`,
`@fortawesome/free-brands-svg-icons ^7.3.1`, `@fortawesome/free-regular-svg-icons ^7.3.1`,
`@fortawesome/free-solid-svg-icons ^7.3.1`, `@fortawesome/react-fontawesome ^3.5.0`,
`@react-oauth/google ^0.13.5`, `@tailwindcss/vite ^4.3.3`, `@types/react-router-dom ^5.3.3`,
`axios ^1.20.0`, `formik ^2.4.9`, `jwt-decode ^4.0.0`, `react ^19.2.8`, `react-dom ^19.2.8`,
`react-router-dom ^7.18.4`, `react-toastify ^11.1.0`, `recharts ^3.10.1`, `tailwindcss ^4.3.3`,
`yup ^1.7.1`.

Frontend `devDependencies`: `@eslint/js ^10.0.1`, `@recharts/devtools ^0.0.19`,
`@types/react ^19.2.18`, `@types/react-dom ^19.2.7`, `@vitejs/plugin-react ^6.1.1`,
`eslint ^10.10.0`, `eslint-plugin-react-hooks ^7.1.1`, `eslint-plugin-react-refresh ^0.5.6`,
`globals ^17.12.0`, `vite ^8.3.0`.

Backend `dependencies`: `@google/generative-ai ^0.24.1`, `bcrypt ^6.0.0`, `cors ^2.8.6`,
`dotenv ^18.0.6`, `express ^5.2.1`, `jsonwebtoken ^9.0.3`, `mongoose ^9.11.1`,
`multer ^2.4.0`, `stripe ^23.0.1`.

Notes:

- `@types/react-router-dom` is present despite a JavaScript-only codebase (unused
  types, harmless).
- `@recharts/devtools` is imported in **production** component code
  (`Dashboard.jsx` renders `<RechartsDevtools />`), not just tooling.
- No formatter (Prettier) and no CSS preprocessing (Sass/PostCSS config).
- Scripts: frontend `dev`/`build`/`lint`/`preview`; backend `start` (`node index.js`)
  and a `test` script that intentionally fails.

---

## 10. Styling system (current state)

- **Tailwind CSS v4**, CSS-first: `src/index.css` does `@import "tailwindcss"` and
  declares no `@theme`. There is no `tailwind.config.js`.
- `* { box-sizing: border-box; font-family: "Lato" }` globally overrides the font
  for every element — a serif/sans pairing cannot work until this rule is
  replaced.
- Everything else is inline utility classes with hardcoded palettes: `blue-900`,
  `blue-700`, `blue-600`, `indigo-*`, `emerald-*`, `rose-*`, `slate-*`,
  `gray-*`, `bg-[#182878]`, `bg-[#32833b]`, `bg-[#b8c20b]`.
- Three hand-written stylesheets: `index.css` (fonts + Tailwind), `App.css`
  (payment success/fail keyframes, `@media (prefers-reduced-motion: reduce)`),
  `pages/Pnf.css` (404 layout, layered book illustration, warm palette, reduced
  motion).
- Custom CSS values in use: `h-52.2`, `w-150`, `h-87.5`, `md:h-100`, `size-35`,
  `left-65`, `top-25`, `top-52`, `md:px-30`, `wrap-break-word`, `left-65` — several
  are Tailwind v4 arbitrary-ish fractional utilities; verify each still compiles
  before relying on it.
- `index.html` has a hardcoded `<title>bookstore-app</title>` and references
  `/favicon.svg`.

---

## 11. Known risks and technical debt (observations only — do not fix here)

Recorded so the redesign does not accidentally depend on or worsen them. All
backend items belong to a separate, approved workstream.

### Security

1. **`/google-login` trusts client-supplied identity.** The server does not verify
   the Google credential; posting any known email returns a valid JWT. This is the
   most serious finding in the repository.
2. **Password hashes are returned by the API** (`/register`, `/login`,
   `/google-login` return the full user document) and then persisted in
   `sessionStorage` by the frontend.
3. Row-level ownership is partially enforced: deleting is owner-scoped and profile
   editing is self-scoped, but `/single-book/:id` returns **any** book to **any**
   authenticated user, including pending/sold books and other sellers' listings.
4. JWTs have no expiry and no revocation path; `sessionStorage` is readable by any
   injected script.
5. `cors()` allows all origins with no allowlist.
6. Auth middlewares `console.log` the raw `Authorization` header and the token.
7. `/all-books` builds a `$regex` directly from the `search` query parameter
   (no escaping, potential ReDoS/expensive queries).
8. Uploads are stored on local disk with a filename derived from
   `file.originalname` (no sanitization) and served publicly; this breaks on
   ephemeral hosts.
9. No Stripe webhook: paid-but-unverified checkouts leave inventory inconsistent.

### Reliability / correctness

10. `App.jsx`'s preloader `useEffect` has no dependency array and re-arms a 5 s
    timer every render; `/` and `/admin-dashboard` are effectively blocked for 5 s
    on every visit.
11. `Home.jsx` fetches `/home-books` with no error handling; `/home-books` also
    returns pending/sold books, unlike the collection endpoint.
12. `/single-book/:id` returns `200 null` for a missing book instead of `404`.
    `ViewBook` now answers that response, and a refused request, with a panel
    instead of the old indefinite "Loading book details..." text (8 December
    2026); the endpoint itself still returns `200` rather than `404`.
13. ~~`AllBooks` hardcodes `alt="The Da Vinci Code"` on every cover image~~ —
    fixed in Phase 3, `BookCard` derives alt text per book.
    ~~The category rail is derived from every returned listing (sold/pending
    included)~~ — fixed 8 December 2026: the rail is derived from the last
    fetched set, filtered to available listings. Still true: the category filter
    works on the last fetched set rather than the current search result (a search
    replaces the narrowed set, so it can drop the checked category's pill), and
    the page refetches on each keystroke.
14. `Contact.jsx` has `allowfllscreen` (typo) and duplicated `"key"` props risk is
    absent, but the map iframe has no `title`, which is an accessibility failure.
15. Admin dashboard shows mock Recharts data (`generateMockData(6, 823)`) and
    hardcoded `100+` KPIs; `Settings` is a stub that says "settings content".
16. `Resource.jsx` types into `allUsers` without a loading or failure state, and
    `getUsers` has no error handling.
17. `EditProfile.jsx` declares `handlePictureChange` before `picture`/`setPicture`
    state is created (works at runtime because the handler runs later, but it is
    fragile ordering and a lint/readability hazard).
18. Response shapes are inconsistent: JSON strings (`"Invalid Password"`) vs
    `{ message }` vs raw array. Error UI must keep handling both forms.
19. `GET /` and `POST /` are registered after `server.listen`, and error-handler
    ordering is unusual; there is no health endpoint for tooling.

### UI/UX debt

20. Header, footer, book cards, tabs, forms and buttons are duplicated inline with
    no primitives; "BOOKSTORE" branding is hardcoded in three components.
21. Three external hotlinks (`logo.png` on Vercel, Dribbble GIF preloader, LinkedIn
    avatar) mean the UI can break or change invisibly; all are third-party
    dependencies with no local fallback.
22. Lorem ipsum is shipped in the footer, contact page and testimonial; the
    newsletter input has no handler; social icons are non-interactive glyphs.
23. The login screen's "Forgot Password?" link is `href="#"` and there is no reset
    endpoint, so it does nothing. It is kept visible and documented (Phase 5); no
    flow was invented for it.
24. The register form's confirm-password field is not bound to Formik, so it is
    neither validated nor submitted; the two password values can differ.
23. Emoji are used as UI iconography (dashboard cards, collection login gate).
24. `<marquee>` on the admin header is deprecated and inaccessible.
25. Global `font-family: Lato` in `*` blocks any typographic system.
26. Mobile header renders the account control twice, and the mobile menu toggle
    lacks `aria-expanded`.
27. No automated tests exist for any flow; verification is manual only.

---

## 12. Verification status of this document

- Read: both `package.json` files, `.env.example` files, `index.html`,
  `vite.config.js`, `eslint.config.js`, `.gitignore`, all 22 frontend JS/JSX/CSS
  source files under `bookstore-app/src` (excluding binary assets), and all 9
  backend source files.
- Not read: `.env`, `.env.local`, `.env.development.local` (secrets, gitignored by
  policy), `node_modules/`, `dist/` build output, `package-lock.json` internals,
  `public/icons.svg` (unused by any component that was read).
- Not executed: no server was started, no API calls were made, no database was
  touched, no packages installed, no builds or lints run. All statements about
  runtime behavior are derived from source reading.
