# Go Business — Referral Dashboard

A React app for tracking referrals, earnings, and partner activity. Built as part of the Go Business coding assessment.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Test login

- **Email:** `admin@example.com`
- **Password:** `admin123`

## Routes

| Path | Description |
|------|-------------|
| `/login` | Sign in |
| `/` | Referral dashboard (protected) |
| `/referral/:id` | Single referral details (protected) |
| `*` | 404 page |

## Build & deploy

```bash
npm run build
```

Deploy the `dist` folder to Vercel or Netlify. SPA routing is handled via `vercel.json`.

## Stack

- React 18 + Vite
- React Router v6
- js-cookie for JWT storage
- API: `https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com`
