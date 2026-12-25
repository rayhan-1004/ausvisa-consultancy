# AusVisa Consultancy

Independent private Australian visa advisory web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **PostgreSQL**, and **Prisma**.

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (never commit .env)
cp .env.example .env
# Set DATABASE_URL and AUTH_SECRET in .env

# 3. Run Prisma migrations and seed demo data
npx prisma generate
npx prisma migrate deploy
npm run db:seed

# 4. Start development server
npm run dev
```

## Private Document Storage Notice (Important for Production)

Uploaded client documents are stored privately outside `public/` (in `storage/documents/`) through the storage abstraction in `src/lib/document-storage.ts` (`saveDocument`, `readDocument`, `deleteDocument`) and served exclusively via the authenticated `/api/documents/[docId]/download` endpoint.

> **Production Warning:** Local disk storage (`storage/documents/`) will **NOT** persist on serverless platforms such as **Vercel**. Before going live in production, swap the implementation inside `src/lib/document-storage.ts` to **Cloudflare R2** or **AWS S3** (no API route changes required).
