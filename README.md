# AusVisa Consultancy — Australian Visa Agency Platform

A full-stack, bilingual (**English + Bangla**) private Australian visa consultancy platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **PostgreSQL**, and **Prisma**.

> **Legal Notice:** This is a private visa consultancy website. It is **not** affiliated with the Australian Government or the Department of Home Affairs. No visa outcome is ever guaranteed. Official government visa fees are separate and confirmed against official sources.

---

## Features & Panels

### 1. Public Website (Bilingual EN / BN)
- **Home (`/`)**: Hero, live database visa category cards, 4-step process, why-choose-us, FAQ preview, consultation CTA.
- **Visas (`/visas` & `/visas/[slug]`)**: 10 Australian visa pathways loaded from PostgreSQL with search, category filter, eligibility criteria, document checklists, step-by-step process, transparent service-charge vs. government-fee separation, and visa-specific FAQs.
- **Eligibility Checker (`/eligibility`)**: 3-step assessment wizard with a pure-function Skilled Points Calculator (65-point EOI threshold, 20-point combined experience cap, 190/491 nomination preview) that saves leads to the CRM.
- **Consultation Booking (`/book-consultation`)**: 14-day Dhaka calendar (Fridays closed, 6 BST slots), double-booking protection (`409`), booking confirmation code, and automatic CRM lead creation.
- **Content & Legal Pages**: `/about`, `/contact` (honeypot + rate-limited form), `/blog`, `/blog/[slug]`, `/faq`, `/success-stories`, `/privacy`, `/terms`, `/refund-policy`, `/disclaimer`, dynamic `/sitemap.xml`, and `/robots.txt`.

### 2. Client Portal (`/dashboard` & `/apply`)
- **8-Step Online Application Wizard (`/apply`)**: Draft auto-save at every step, resume from dashboard, server-side Zod validation, unique application codes (`AVC-APP-YYYYMMDD-XXXX`), and read-only lock after submission.
- **Private Document Upload (`/dashboard/applications/[id]`)**: Server-side MIME + magic-byte validation (PDF/JPG/PNG, max 10 MB), UUID storage outside `public/`, authenticated download route, replace/delete rules (approved docs locked).
- **Manual Payments & Invoices (`/dashboard/payments`, `/dashboard/invoices/[paymentId]`)**: Agency service charge tracking in BDT (`৳`), bKash/Nagad/Bank manual submission with installment support, TrxID uniqueness check, due progress bar, and print-friendly A4 receipts.
- **Profile & Notifications**: `/dashboard/profile`, real-time database-backed bilingual notification bell, and forgot/reset password flow (`/forgot-password`, `/reset-password`).

### 3. Admin / Consultant / Staff Panel (`/admin`)
- **Role-Based Access Control (enforced in API routes & pages)**:
  - `SUPER_ADMIN`: Full access across applications, payments, CRM, appointments, CMS content, site settings, users, and reports.
  - `CONSULTANT`: Sees only assigned applications, their documents, and their payments (cannot verify payments); can view leads and appointments.
  - `STAFF`: Leads CRM and Appointments only (blocked from applications, documents, and payments).
  - `CUSTOMER`: Blocked from all `/admin` routes.
- **Modules**: `/admin` (live KPIs & charts), `/admin/applications`, `/admin/payments` (verify/reject/refund/cash record), `/admin/leads` (CRM workflow), `/admin/appointments` (confirm/cancel/reschedule), `/admin/content` (Visas, Blog, FAQs, Testimonials, Success Stories), `/admin/settings` (live agency name/contact/bKash/Nagad/Bank), `/admin/users` (create/activate/deactivate/reset password), `/admin/reports` (metrics + CSV export).

---

## Tech Stack
- **Framework**: Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 (Deep Navy + Gold + Off-White design system)
- **Database & ORM**: PostgreSQL (Neon or self-hosted) + Prisma 6
- **Auth & Validation**: `jose` (HS256 JWT in `httpOnly` cookie) + `bcryptjs` + `zod`

---

## Local Setup (Step by Step)

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Create `.env` from `.env.example`:**
   ```bash
   cp .env.example .env
   ```
   Fill in `DATABASE_URL` (PostgreSQL connection string) and a 32+ character `AUTH_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. **Run Prisma generate, migrations, and idempotent seed:**
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run db:seed
   ```
4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Demo Login Accounts (DEMO ONLY — Change/Delete Before Go-Live)

| Role | Email | Password | Lands On |
| :--- | :--- | :--- | :--- |
| `SUPER_ADMIN` | `admin@ausvisaconsultancy.example` | `Admin@123456` | `/admin` |
| `CONSULTANT` | `consultant@ausvisaconsultancy.example` | `Consultant@123456` | `/admin` |
| `STAFF` | `staff@ausvisaconsultancy.example` | `Staff@123456` | `/admin` |
| `CUSTOMER` | `client@ausvisaconsultancy.example` | `Client@123456` | `/dashboard` |

---

## Folder Structure

```text
prisma/
  schema.prisma              # 17 PostgreSQL models + enums
  migrations/                # Versioned SQL migrations
  seed.ts                    # Idempotent seed (10 visas, docs, FAQs, blog, settings, demo users)
storage/
  documents/                 # Private uploaded files (outside public/, gitignored)
src/
  app/                       # Next.js App Router pages & REST API routes
    (public pages)           # /, /visas, /eligibility, /book-consultation, /blog, /faq, /contact, etc.
    dashboard/               # Customer portal, profile, applications, payments, invoices
    admin/                   # Admin/Consultant/Staff panel
    api/                     # Authenticated & rate-limited API handlers
  components/                # Reusable UI, layout, dashboard, admin, analytics, notifications
  config/site-settings.ts    # Central fallback agency configuration
  lib/                       # Auth, Prisma, rate-limit, points calculator, document storage, payment provider, mailer, analytics
  proxy.ts                   # Route protection middleware
```

---

## Production & Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for both **Vercel + Neon** and **VPS (Node + PM2 + Nginx + SSL)** deployment guides, plus the mandatory **Pre-Live Checklist**.

> **Storage Warning:** Local disk document storage (`storage/documents/`) does **not** persist on serverless platforms like Vercel. Before accepting real customer documents on Vercel, wire Cloudflare R2 or AWS S3 into `src/lib/document-storage.ts`, or deploy on a VPS with persistent disk + backups.
