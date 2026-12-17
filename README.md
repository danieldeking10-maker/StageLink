# StageLink

**Music & Entertainment Booking Platform** — a two-way marketplace that connects entertainment professionals with clients, organisations and event organisers across Ghana.

Singers, instrumentalists, bands, DJs, MCs, event planners, dancers and other performers can publish a professional profile, showcase photos and performance videos, set their charges and receive bookings. Clients can discover talent, compare prices, check availability, chat with providers, pay securely and leave reviews — all from one account.

> **Status: front-end prototype.** Every screen is clickable and fully navigable, but there is no backend, database, payment gateway or real authentication. All data comes from a seeded in-memory dataset shaped like a real API (`src/data/mock.js`), so screens can be wired to a server later without redesigning the UI.

---

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
```

| Script | Description |
| --- | --- |
| `npm run dev` | Vite dev server on port 5173 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build on port 4173 |

### Demo accounts

No backend is required. The login screens validate the presence of credentials, then start a simulated session.

| Role | Email | Password |
| --- | --- | --- |
| Client | `nana.kofi@example.com` | `stagelink` |
| Service provider | `hello@highlifekings.com` | `stagelink` |
| Administrator | `admin@stagelink.gh` | `administrator` |

Each login screen has a one-click demo button that fills these values. Admin access is restricted to `@stagelink.gh` addresses and is followed by a 6-digit email verification code (any six digits are accepted in the prototype). The email-code and password-reset screens accept any valid input.

A single account holds both roles: sign in, then use **Switch to Provider** / **Switch to Client** in the sidebar.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 18.3 |
| Build | Vite 6 |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite` (CSS-first `@theme` tokens — no `tailwind.config.js`) |
| Routing | React Router 6 (`react-router-dom`) |
| Icons | `lucide-react` |
| State | React Context (`AppProvider` / `useApp`) |
| Import alias | `@` → `src` |

### Design system

A "deep plum + antique gold on a warm cream canvas" identity, defined once in `src/index.css`:

- Colour scales `plum-50…950`, `gold-50…900`, `cream-50…300`, `ink-400…900`
- Fonts: Plus Jakarta Sans (`font-display`) for headings, Inter for body
- Layered gradient washes, brand glows and a fine paper grain (`--sl-canvas`, `.canvas-texture`, `.texture-paper`) so no surface is a flat fill
- Shared utilities: `brand-gradient`, `gold-text`, `hairline`, `focus-ring`, `no-scrollbar`, `animate-rise` / `animate-fade` / `animate-pop`

---

## Route map

### Public website
| Path | Screen |
| --- | --- |
| `/` | Homepage — hero search, categories, featured and recently added providers, dual-role explainer, testimonials, support details |
| `/explore` | Search and filter verified professionals (price, location, rating, availability, travel) |
| `/providers/:slug` | Provider profile — about, gallery and videos, packages and charges, reviews, and the booking widget |
| `/how-it-works` | Platform walkthrough, provider requirements, security, FAQ |
| `*` | Not found |

### Authentication
`/login` · `/register` · `/verify` · `/forgot-password` · `/reset-password` · `/admin/login`

### Client dashboard (`/client`)
`/client` overview · `explore` · `bookings` · `bookings/:id` · `checkout/:id` · `saved` · `messages` · `payments` · `reviews` · `support` · `profile`

### Service provider dashboard (`/provider`)
`/provider` overview · `requests` · `calendar` · `services` · `messages` · `earnings` · `reviews` · `settings`

### Administrator console (`/admin`)
`/admin` overview · `users` · `approvals` · `categories` · `bookings` · `payments` · `disputes` · `reports` · `announcements` · `analytics`

`/client` and `/provider` are behind a `RequireUser` guard that redirects to `/login`; `/admin/*` redirects to `/admin/login` until the secure admin session is started.

---

## Project structure

```
src/
├── App.jsx                    # Route map and role guards
├── main.jsx                   # Entry point (BrowserRouter)
├── index.css                  # Tailwind v4 theme tokens, base styles, utilities
├── components/
│   ├── ui/index.jsx           # Design kit: Button, Card, Badge, Input, Select, Modal, DataTable, …
│   ├── layout/                # SiteLayout, ClientLayout, ProviderLayout, AdminLayout, DashboardShell, AuthShell, Toaster
│   ├── feature/               # ProviderCard, MiniCalendar, Charts, CategoryIcon
│   └── Logo.jsx
├── context/AppContext.jsx     # Session, role switching, bookings, payments, messaging, notifications, toasts
├── data/mock.js               # Seeded dataset (providers, bookings, threads, transactions, admin records)
├── hooks/useClickOutside.js
├── lib/
│   ├── constants.js           # Statuses, Ghana regions/cities, service types, MoMo networks, deposit options
│   └── utils.js               # cn, GHS formatting, date helpers, image helper
└── pages/
    ├── public/  auth/  shared/  client/  provider/  admin/
```

---

## Feature coverage

**Accounts** — registration (full name, email, phone, role), login/logout, email and phone verification, password recovery and reset, profile management, dual-role accounts with dashboard switching.

**Provider tools** — profile creation and editing, photo and video galleries, service packages with pricing, experience and areas of operation, availability calendar, booking requests with accept/decline, client messaging, booking history and earnings, verification badges after admin approval.

**Client tools** — search and category browsing, provider profiles, price comparison, availability checks, booking requests, deposits and balances, direct messaging, booking history, cancellations, ratings and reviews.

**Bookings** — request submission with event date, time, venue and description, provider accept/decline, status notifications, double-booking prevention, progress tracking and history.

**Payments** — Ghana-focused methods: MTN Mobile Money, Telecel Cash, AT Money, Visa/Mastercard/gh-link. Deposits, outstanding balances, receipts, transaction history, escrow-protected checkout and refund procedures. Payment and payout screens are simulations; a production build would integrate Paystack or Flutterwave.

**Communication** — direct and booking-linked conversations, enquiry threads, unread counts and notification bell.

**Notifications** — booking requests and decisions, payments, new messages, approaching events, cancellations and rescheduling, profile approval outcomes, announcements.

**Administration** — user management, provider application review with approve/reject, account suspension, category management, booking and payment monitoring, complaints and dispute handling, reported content moderation, announcements, and platform reports and analytics.

**Support and security** — complaint submission, fraudulent account and behaviour reporting, booking and payment assistance, role-based access, credential and privacy screens.

---

## Implementation phases

The brief's six-phase plan maps onto the prototype as follows.

| Phase | Scope | Prototype |
| --- | --- | --- |
| 1 | Foundation and user management | Homepage, registration, login, verification, client and provider accounts, profiles, admin login and dashboard |
| 2 | Provider management and approval | Provider registration, profile editing, media upload, pricing, admin review, verification badges |
| 3 | Booking and availability | Search and browse, categories, requests, accept/decline, calendar, availability, history, double-booking prevention |
| 4 | Payments | Mobile Money and card methods, deposits, full payment, receipts, transaction history, refunds |
| 5 | Communication and reputation | Messaging, booking notifications, email/SMS alerts, reviews and ratings, support, disputes |
| 6 | Advanced features | Location search, recommendations, premium subscriptions, featured ads, live streaming, group bookings, digital contracts, referrals, advanced analytics |

Phases 1–5 are represented as working screens. Phase 6 features appear as designed surfaces (analytics dashboards, premium and advertising placements, recommendations) without their backend services.

---

## Known limitations

- No backend, persistence or real-time transport — state resets on reload.
- Authentication, verification codes, password reset, payments and payouts are simulated client-side.
- Images are generated from a text-to-image endpoint via the `img()` helper in `src/lib/utils.js`, so first paint depends on network access.
- Platform statistics shown on the homepage and analytics screens are seeded headline figures, not measured data.
