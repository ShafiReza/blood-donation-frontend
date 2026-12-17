# LifeFlow Frontend

Next.js 15 (App Router) + TypeScript + Tailwind CSS + shadcn/ui-style components for **LifeFlow – Blood Donation & Community Platform**. Uses React Hook Form + Zod, TanStack Query, Axios, Recharts, Framer Motion, Lucide and the Better Auth client.

## Quick start
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```
Start the backend first (see `backend/README.md`), run `npm run seed` there, then log in with the demo accounts:

| Role | Email | Password |
|---|---|---|
| Admin | admin@lifeflow.com | Admin@123456 |
| Volunteer | volunteer@lifeflow.com | Volunteer@123456 |
| Donor | donor@lifeflow.com | Donor@123456 |

## Environment
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | API base URL including `/api` (e.g. `https://your-api.onrender.com/api`) |
| `NEXT_PUBLIC_APP_NAME` | Brand name (default `LifeFlow`) |

Only `NEXT_PUBLIC_*` values reach the browser. No secrets live in this app; Gemini, ImageBB and Stripe keys stay on the backend.

## Commands
`npm run dev` · `npm run build` · `npm start` · `npm run typecheck`

## Routes
Public: `/`, `/donation-requests`, `/donation-requests/[id]` (login required), `/search`, `/login`, `/register`.
Dashboard (login required): `/dashboard`, `/dashboard/profile`, `/dashboard/my-donation-requests`, `/dashboard/create-donation-request`, `/dashboard/edit-donation-request/[id]`, `/dashboard/all-users` (admin), `/dashboard/all-blood-donation-request` (admin, volunteer), `/dashboard/funding`.

## How authentication persists
Login/register go through Better Auth (session cookie). The app then calls `POST /api/session/token` and keeps the returned JWT in `localStorage`; Axios sends it as a Bearer token. On every page load `AuthProvider` restores the user from the JWT (or, if it expired, from the session cookie), so refreshing `/dashboard/*` keeps you signed in. The server re-checks role and status on each request.

## Payments
**Give Fund** → backend creates a pending payment and a real Stripe Checkout Session → browser redirects to Stripe → Stripe sends the user back to `/dashboard/funding?status=…&tran_id=…` → this page calls `POST /payments/confirm` (or `/payments/cancel`), the backend re-verifies the session with Stripe and this page shows the stored result (the URL value is never trusted).

## Deploy to Vercel
Import the `frontend` folder, set `NEXT_PUBLIC_API_URL` to your deployed API (`https://…/api`) and `NEXT_PUBLIC_APP_NAME`. Add the Vercel URL to the backend `FRONTEND_URL`. Direct navigation and refresh work on every route (all pages are App Router routes).

## Verification status
Authored in an offline sandbox: dependencies were not installed, so `npm run build` / `typecheck` and live flows have **not** been run (files were syntax-checked only). Run `npm install && npm run typecheck && npm run build` first.
