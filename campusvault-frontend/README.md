# CampusVault — Frontend

React + Tailwind frontend for CampusVault (student + university admin sides).
Sky-blue palette, Sora/Inter type, and the "punch-hole" dot motif as the
signature detail, matching the design reference.

## Running without the backend (demo mode)

`REACT_APP_DEMO_MODE=true` is set in `.env` by default, so `npm start` works
immediately with no backend running — every API call resolves from
`src/mockData.js` instead. Fixed demo ids are used throughout (see that file)
so links between pages (resource cards → detail, moderation → approved feed)
stay consistent within a session. State resets on page refresh.

Demo login (any password): `aditi@dce.edu` (student) or `admin@dce.edu`
(university admin). Registering a new account in demo mode fabricates a user
locally — it isn't saved anywhere real.

**Once the real backend is running**, set `REACT_APP_DEMO_MODE=false` (or
delete the line) in `.env` and restart `npm start`.

## Pages

Public:
- `/` — marketing landing page
- `/login`, `/register` — auth (role toggle: student / university, with a
  university picker for students and a "create a new campus" field for
  admins)

Student app (behind login, `/app/*`, sidebar shell in `AppShell.jsx`):
- `/app` — dashboard (role-aware: student feed, or admin pending-count)
- `/app/browse` — marketplace with search + type filters
- `/app/resources/:id` — resource detail + reviews
- `/app/upload` — upload a resource
- `/app/lost-found` — UI-ready, not backed yet (see below)
- `/app/wishlist` — local-only for now (see below)
- `/app/notifications` — UI-ready, not backed yet (see below)
- `/app/profile` — read-only, from your session data

University admin only:
- `/app/moderation` — approve/reject pending uploads

## API contract

Sourced from `api_integration_guide.md` — this is trusted over what's in the
raw backend code, where the resource routes are actually mounted at the
**singular** `/api/resource` rather than the guide's `/api/resources`. If
uploads/browsing 404 against the real backend, that mismatch is the first
thing to check with your teammate.

```
POST   /api/auth/register     { name, email, password, role, universityId? , universityName? } -> { token, user }
POST   /api/auth/login        { email, password } -> { token, user }

GET    /api/university                                    (public)

POST   /api/resources/upload        multipart: title, description, type, course, department, semester, price, file
GET    /api/resources/approved      ?search=&type=&department=&course=&semester=&minPrice=&maxPrice=
GET    /api/resources/pending       university role only
PUT    /api/resources/moderate/:id  university role only, { status }
POST   /api/resources/review/:id    { rating, review }
```

`type` is one of `"note" | "paper" | "syllabus" | "recorded_lecture"`.
There's no `GET /api/resources/:id` or delete endpoint yet — resource detail
is passed via router state from the list, with a refetch-and-find fallback
for direct links/refresh.

### Not yet built on the backend

These pages exist and look right, but there's no backend support yet — swap
the stub logic for real calls once the routes exist:
- **Lost & found** — no model/routes at all; the page keeps reports in
  local React state only.
- **Notifications** — no model/routes at all; empty shell.
- **Wishlist** — the `User` model has a `wishlist` field, but no
  `GET/POST/DELETE /api/wishlist` routes exist, so it's tracked in
  `localStorage` (`src/utils/wishlist.js`) and cross-referenced against the
  approved feed.
- **Profile editing** — no `PATCH /api/users/me`; the profile page is
  read-only, showing what's already in the session.

## Setup

```
npm install
npm start          # demo mode is on by default, see above
```

To point at a real backend: edit `.env`, set `REACT_APP_API_URL` to your
teammate's server and `REACT_APP_DEMO_MODE=false`.
