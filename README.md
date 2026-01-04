# Finance Assignment 💼📊

**A small personal finance tracker built with Next.js and Supabase** — add and list transactions, view a financial summary, and run built‑in tests to validate calculation and tenant isolation logic.

---

## 🚀 Quick overview

- **Stack:** Next.js (App Router), Supabase, Tailwind CSS, TypeScript
- **Purpose:** Educational assignment to demonstrate secure tenant-aware transaction storage, basic financial calculations, and a small component library
- **Key features:** add transactions, transaction list, financial summary, auth via Supabase

---

## 📦 Getting started

Prerequisites:

- Node.js (v18+ recommended)
- npm or yarn
- A Supabase project (or use the provided `/.env.local` values for demo)

Clone and install:

```bash
git clone <this-repo-url>
cd finance-assigment
npm install
```

Create environment variables:

- Copy `.env.local` (or create it) and set the values below. **Do not commit secrets.**

```env
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-publishable-or-anon-key>
```

> Tip: The repo contains a `.env.local` file with demo values for quick testing — remove or replace them when sharing the repo.

Run locally:

```bash
npm run dev
# open http://localhost:3000
```

---

## ✅ Available scripts

- `npm run dev` — start dev server
- `npm run build` — build for production
- `npm run start` — start built app
- `npm run lint` — run ESLint
- `npm test` — run Jest tests

---

## 🔬 Tests

This project includes unit tests around core logic:

- `__tests__/financial-calculations.test.ts` — verifies calculations
- `__tests__/tenant-isolation.test.ts` — ensures tenant separation
- `__tests__/unauthorized-write.test.ts` — prevents unauthorized writes

Run tests with:

```bash
npm test
```

---

## 📁 Project structure (high level)

- `app/` — Next.js app (routes and pages)
- `components/` — UI components (forms, lists, summary)
- `lib/` — utils, types, Supabase clients and actions
- `__tests__/` — test suite

---

## 🧭 Notes & deployment

- This app is ready to be deployed to Vercel or similar. Set the same environment variables in your hosting provider.
- Make sure you do **not** commit `.env.local` with real keys to public repositories.

---

## 🛡 Security & privacy

- Be cautious with keys and PII. For production, use server-side secrets and follow Supabase best practices.
- The repo includes tests that check tenant separation; use them as a guard when changing access logic.

---





