# Deployment Guide — AusVisa Consultancy

This guide covers two production deployment options — **Option A: Vercel + Neon** and **Option B: Linux VPS (Recommended for Private Document Storage)** — followed by the mandatory **Pre-Live Checklist**.

---

## Option A: Vercel + Neon PostgreSQL

> **CRITICAL STORAGE WARNING (VERCEL):**
> Uploaded customer documents are currently stored on local disk (`storage/documents/`). **Serverless platforms like Vercel have ephemeral filesystems — files saved to local disk will disappear across deployments or function invocations.**
> Before accepting real customer documents on Vercel, swap the storage adapter in `src/lib/document-storage.ts` (`savePrivateDocument`, `readPrivateDocument`, `deletePrivateDocument`) to **Cloudflare R2** or **AWS S3** (private bucket, no public ACL). No API routes need to change.

### 1. Environment Variables (Vercel Project Settings -> Environment Variables)
Set these for **Production** (and Preview if desired):
- `DATABASE_URL` — Neon PostgreSQL pooled connection string (`?sslmode=require`)
- `AUTH_SECRET` — Strong 64-char hex secret (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `NEXT_PUBLIC_APP_URL` — Your live domain, e.g. `https://ausvisaconsultancy.com`
- `PAYMENT_PROVIDER` — `manual` (until a live gateway is contracted and wired)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — Optional; required for outbound emails & password reset emails
- `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID` — Optional; leave empty until marketing accounts are ready

### 2. Build & Database Migration Commands
- **Build Command:** `npx prisma generate && npm run build`
- **One-time / Release Migration Command (run against production DB):**
  ```bash
  npx prisma migrate deploy
  npm run db:seed
  ```
  *(Note: `npm run db:seed` is idempotent and safe to re-run, but remove/change demo accounts immediately after initial seeding.)*

### 3. Custom Domain on Vercel
1. Go to **Project Settings -> Domains** and add your apex domain + `www` subdomain.
2. Add the DNS `A` / `CNAME` records shown by Vercel at your domain registrar.
3. Wait for automatic Let's Encrypt SSL provisioning and verify `NEXT_PUBLIC_APP_URL` matches the canonical HTTPS domain.

---

## Option B: Linux VPS (Node + PM2 + Nginx + SSL) — Recommended for Local Document Storage

Deploying on a VPS (Ubuntu 22.04/24.04) gives you a persistent `storage/documents/` directory outside `public/` with full control over backups.

### 1. Server Prerequisites
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx certbot python3-certbot-nginx git
sudo npm install -g pm2
```

### 2. Clone, Configure & Build
```bash
git clone <your-repo-url> /var/www/ausvisa
cd /var/www/ausvisa
cp .env.example .env
nano .env   # Fill DATABASE_URL (Neon or local Postgres), AUTH_SECRET, NEXT_PUBLIC_APP_URL

npm ci
npx prisma generate
npx prisma migrate deploy
npm run db:seed   # First time only
npm run build
```

### 3. Persistent Private Document Storage & Backups
- Documents are saved to `/var/www/ausvisa/storage/documents/` (outside `public/`).
- Set strict directory permissions:
  ```bash
  mkdir -p /var/www/ausvisa/storage/documents
  chmod 700 /var/www/ausvisa/storage/documents
  ```
- **Daily Backup Recommendation:** Schedule a cron job to back up both PostgreSQL (`pg_dump`) and `/var/www/ausvisa/storage/documents/` to encrypted off-server storage (e.g., Backblaze B2, Cloudflare R2, or AWS S3 via `rclone`).

### 4. Run with PM2
```bash
pm2 start npm --name "ausvisa" -- start
pm2 save
pm2 startup
```

### 5. Nginx Reverse Proxy + Let's Encrypt SSL
Create `/etc/nginx/sites-available/ausvisa`:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    client_max_body_size 15M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```
Enable site & obtain SSL:
```bash
sudo ln -s /etc/nginx/sites-available/ausvisa /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### 6. Update / Redeploy Steps (VPS)
```bash
cd /var/www/ausvisa
git pull origin master
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
pm2 reload ausvisa
```

---

## Mandatory Pre-Live Checklist (Complete Before Accepting Real Clients)

- [ ] **Rotate Neon Database Password:** The development Neon connection string was shared in chat during initial setup. Reset the Neon role password in the Neon Console and update `DATABASE_URL` in `.env` / hosting env vars.
- [ ] **Generate Fresh `AUTH_SECRET`:** Use a new 64-character random secret in production.
- [ ] **Replace/Delete Demo Accounts:** Change the `SUPER_ADMIN` password immediately, create real consultant/staff accounts, and deactivate or delete all `@ausvisaconsultancy.example` demo users.
- [ ] **Update Agency Identity (Admin -> Site Settings):** Set real agency name, phone, WhatsApp number, email, Dhaka office address, social links, and real bKash / Nagad / Bank account details (removing all `DEMO` text).
- [ ] **Replace DEMO Visa Service Charges & Content:** Review all 10 visa types in **Admin -> Content**, update service charges with real BDT amounts, keep official government fees noted as separate/confirmed from Home Affairs, and replace DEMO blog posts, testimonials, and success stories with real approved content.
- [ ] **Document Storage Plan:** If hosting on Vercel, wire Cloudflare R2 or AWS S3 into `src/lib/document-storage.ts`. If on VPS, verify encrypted off-site backups of `storage/documents/`.
- [ ] **Configure Outbound Email (SMTP):** Provision SMTP credentials, attach `nodemailer` in `src/lib/mailer.ts`, and test password reset + status change + payment verified emails.
- [ ] **Payment Gateway Decision:** Keep `PAYMENT_PROVIDER=manual` (bKash/Nagad/Bank verification) or wire SSLCommerz/Stripe into `src/lib/payment-provider.ts` once merchant accounts are approved.
- [ ] **Marketing & Analytics (Optional):** Add real `NEXT_PUBLIC_GA_ID` and/or `NEXT_PUBLIC_META_PIXEL_ID` when ready.
- [ ] **Database Backup Schedule:** Confirm automated Neon snapshots or daily `pg_dump` backups.
