# SkillBridge AI

**Connecting SMEs with Verified Digital Talent.**

A full-stack SaaS marketplace where small and medium businesses post projects and hire AI-matched, verified freelance developers, designers, marketers, and other digital professionals — built as a single Next.js 14 monolith (frontend, API, and database access all in one repository, per the assignment's architecture constraint).

Live demo: https://skillbridge-ai-one.vercel.app
Repository: `github.com/code-samid/skillbridge-ai`

---

## Why this project

Most portfolio marketplace clones stop at "list some cards and a login form." SkillBridge AI implements the parts that are actually hard: role-based auth with refresh-token rotation, a moderation pipeline for user-generated listings, server-side pagination/filtering across five different resource types, and dashboards that reflect real relational data rather than static mockups.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router, Route Handlers as the backend) |
| Language | TypeScript, strict mode |
| Styling | Tailwind CSS with a custom design-token system (light/dark) |
| Animation | Framer Motion |
| Forms & validation | React Hook Form + Zod (shared schemas between client and server) |
| Data fetching | TanStack Query + Axios |
| Charts | Recharts |
| Database | MongoDB Atlas via Mongoose |
| Auth | JWT (access + refresh) via `jose` (Edge-compatible), bcrypt password hashing, httpOnly cookies |
| Media | Cloudinary |
| Icons | Lucide React |

## Architecture

Everything lives inside one Next.js project — there is no separate Express/Nest backend. API routes are implemented as Route Handlers under `src/app/api/`, and talk directly to MongoDB Atlas via Mongoose models. Authentication and role-based route protection run in Edge Middleware (`src/middleware.ts`).

```
src/
├── app/                  # Pages + API route handlers (App Router)
│   ├── api/              # REST API: auth, users, professionals, businesses,
│   │                       projects, applications, reviews, favorites,
│   │                       notifications, messages, categories
│   ├── dashboard/        # Role-aware dashboards (business / professional / admin)
│   ├── explore/          # Talent + project search
│   ├── services/         # Project posting & management (business)
│   └── ...               # profile, favorites, messages, login, register, etc.
├── components/           # UI primitives, layout, landing sections, dashboard widgets
├── hooks/                # TanStack Query hooks per resource
├── lib/                  # db connection, auth/JWT, rate limiting, validation schemas
├── models/               # Mongoose schemas (10 collections)
├── middleware.ts         # Edge auth + role-based route protection
└── types/                # Shared TypeScript interfaces & enums
```

## Features

- **Auth**: JWT access (15 min) + refresh (30 days) tokens, bcrypt hashing, httpOnly cookies, automatic silent refresh on 401, token versioning for forced logout, demo login buttons.
- **Roles**: Admin, Business, Professional — enforced both in Edge Middleware and inside each API route.
- **Explore**: multi-criteria search across professionals (category, location, rate, rating, experience, availability) and projects (category, location, budget, remote), with live pagination and sorting.
- **Service management**: businesses post, edit, and delete projects from a searchable, paginated table with review-status badges.
- **Applications**: professionals apply with a cover letter and proposed rate; businesses accept/reject from their dashboard; status changes trigger notifications.
- **Reviews**: rating aggregation recalculated automatically on create/delete.
- **Favorites**: save professionals or projects, toggle from anywhere in the UI.
- **Messaging**: real-time-feeling inbox (short-interval polling) with per-conversation threads and unread counts.
- **Notifications**: bell dropdown with unread badge, mark-as-read, mark-all-read.
- **Admin dashboard**: platform stats chart, moderation queues for pending professionals and projects with one-click approve/reject.
- **Design system**: full light/dark color system from spec, implemented as CSS variables (no flash-of-wrong-theme), Lexend/Inter/JetBrains Mono type system.
- **Resilience**: custom animated 404, route-level and global error boundaries, offline detection banner, standardized API error envelope with rate limiting on auth endpoints.
- **SEO**: metadata API, OpenGraph tags, `robots.ts` and `sitemap.ts`.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in MongoDB URI, JWT secrets, Cloudinary keys
npm run seed                 # creates categories + demo business/professional accounts
npm run dev
```

Then log in with the seeded demo accounts (or the "Demo Business" / "Demo Professional" buttons on the login page):

| Role | Email | Password |
|---|---|---|
| Business | `demo.business@skillbridge.ai` | `DemoPass123!` |
| Professional | `demo.pro@skillbridge.ai` | `DemoPass123!` |

To explore the admin dashboard, register a normal account and manually set its role to `admin` in MongoDB Atlas (there's intentionally no self-service admin signup).

## Environment variables

See `.env.example` for the full list — MongoDB connection string, JWT access/refresh secrets, Cloudinary credentials, rate-limit tuning, and demo account overrides.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run seed` | Seed categories + demo accounts + sample projects |
| `npm run type-check` | TypeScript check with no emit |
| `npm run lint` | ESLint |

## Notes for reviewers

- The rate limiter (`src/lib/rate-limit.ts`) is in-memory, which is a deliberate, documented trade-off for a serverless deployment — swapping in Redis-backed limiting (e.g. Upstash) is a drop-in change behind the same two functions.
- Newsletter and contact forms confirm client-side since those aren't part of the assignment's data model; wiring either to persistence or an email provider is a small, isolated addition.
- Deployment target: Vercel (frontend + API routes) with MongoDB Atlas as the database — no separate backend service to provision.

---

Built by [Samid Ahmed](https://samid-ahmed-portfolio.netlify.app) — [GitHub](https://github.com/code-samid)
