# [BRAND] — Brake pads & discs website

A multilingual (English / Arabic right-to-left / French / Italian) product catalogue and lead-generation site with an admin panel.
No shop, cart or prices: visitors find the right part, then send an inquiry or contact a distributor.

**Design:** Bravero dark and light sections with yellow `#F7C600` accents, Saira headings and body text. Theme styles are in `src/app/theme.css`.

**Stack:** Next.js 16 (React 19, server-rendered pages) · PostgreSQL (Supabase or self-hosted) · Nodemailer (SMTP) · plain CSS.

---

## What's included

**Public site** (`/en`, `/ar`, `/fr`, `/it`)
- Home, Products (brake pads and discs), Product detail, Part Finder, Technology & Quality, Where to Buy, Become a Partner, Check authenticity, Contact Us, About Us, News, Privacy, and Terms & Conditions. The Contact form stores inquiries in PostgreSQL and sends email when SMTP is configured.
- Every page has its own title, description, canonical link and hreflang alternates. `sitemap.xml` and `robots.txt` are generated from the database.
- Cookie banner: Google Analytics only loads after the visitor accepts.

**Admin panel** (`/admin`)
- Inquiries inbox (quotes + distributor applications), with status and CSV export. Every submission is stored and emailed to sales.
- Products: add / edit / hide / delete, vehicles, OE and competitor numbers, specs, photos and PDFs.
- CSV import / export for products, fitment, distributors and authenticity codes, with row-by-row error reports. Exports use the same columns, so they double as templates.
- Distributors, News (EN/FR/AR/IT), Authenticity codes (with "times checked" to spot copied boxes), Documents (catalogue, certificates, mechanic guides), Admin users & password.

**Automatic catalogue logic**
- Make › Model › Year menus are built from the fitment data.
- Pads and discs are linked as "matching parts" when they share an axle and at least one vehicle with overlapping years.
- A disc shows the wear sensor and fitting kit of its matching pads.

---

## Run it on your computer

Needs Node.js 20+ and a PostgreSQL database.

```bash
npm install
cp .env.example .env          # then set DATABASE_URL (and the rest when ready)
npm run db:schema             # create tables
npm run db:seed               # load the sample data in /data
npm run db:italian            # backfill Italian names and the translated news article
npm run admin:create -- you@yourbrand.com "a-long-password"
npm run dev                   # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

## Database: Supabase or your VPS

- **Supabase:** create a project, open *Project Settings › Database › Connection string*, copy the **Session pooler** URI into `DATABASE_URL`, then run `npm run db:schema`. (Only the Postgres database is used — no Supabase Auth or Storage needed.)
- **On the VPS:** `sudo apt install postgresql`, create a user and database, and set `DATABASE_URL=postgres://user:pass@localhost:5432/brakes`.

## Deploy to a Hostinger VPS (Ubuntu)

```bash
# 1. Server setup (once)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx certbot python3-certbot-nginx
sudo npm i -g pm2

# 2. Upload the project to /var/www/brake-site, then:
cd /var/www/brake-site
npm ci
cp .env.example .env && nano .env      # fill in everything (see below)
npm run db:schema && npm run db:seed    # seed only the first time
npm run admin:create -- you@yourbrand.com "a-long-password"
npm run build
pm2 start ecosystem.config.cjs && pm2 save && pm2 startup

# 3. Web server + HTTPS
sudo cp deploy/nginx.conf /etc/nginx/sites-available/yourbrand   # edit the domain names first
sudo ln -s /etc/nginx/sites-available/yourbrand /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d yourbrand.com -d www.yourbrand.com

# 4. Backups (database + uploads, kept 30 days)
crontab -e   →   0 3 * * * /var/www/brake-site/deploy/backup.sh
```

**Updating the code later:** upload the changes, then `npm ci && npm run db:schema && npm run db:italian && npm run build && pm2 restart brake-site`.

Uploaded photos and PDFs are stored in `UPLOAD_DIR` (default `./uploads`). Keep that folder when redeploying.

## Settings (`.env`)

| Setting | What it does |
|---|---|
| `DATABASE_URL` | PostgreSQL connection |
| `SITE_URL` | Your live address, e.g. `https://www.yourbrand.com` (used in sitemap, canonical links and emails) |
| `BRAND_NAME`, `CONTACT_*`, `SOCIAL_*` | Brand name and contact details shown across the site |
| `SMTP_*`, `MAIL_FROM`, `MAIL_TO` | Email for form submissions. Hostinger mail: `smtp.hostinger.com`, port `465`. Without SMTP, submissions are still saved in the admin |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | Google Maps JavaScript API key for Where to Buy. Restrict it to your domain in Google Cloud |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 ID (`G-…`) |
| `GOOGLE_SITE_VERIFICATION` | Search Console "HTML tag" verification code. Then submit `https://yourdomain/sitemap.xml` |
| `STAT_*` | Homepage figures. **Use real numbers only** |
| `SAMPLE_DATA_NOTICE` | Set to `false` once the real catalogue is imported |

The `NEXT_PUBLIC_*` values are built into the pages, so run `npm run build` again after changing them.

## Updating the catalogue from Excel

1. In Excel, save each sheet as **CSV UTF-8** (this keeps Arabic text intact).
2. Admin › **CSV import / export** › import **Products** first, then **Vehicle fitment**.
3. Check the result in Products or the Part Finder.

Column rules (see the files in `/data` for examples):
- `products.csv`: one row per part. Lists in a cell are separated with `|` (e.g. `OE-1|OE-2`). Competitor numbers are `Brand:Number|Brand:Number`.
- `fitment.csv`: one row per vehicle a part fits: `part_number, make, model, year_from, year_to, engine`.
- *Full replace* mode hides (does not delete) parts that are not in the new file.

## Before launch: checklist

- [ ] Replace every `[placeholder]` (brand name, contacts, stats, company story, legal text) — **never publish invented figures or certificates**
- [ ] Import the real catalogue, then set `SAMPLE_DATA_NOTICE=false`
- [ ] Replace the sample distributors and authenticity codes (delete `TEST-1234`)
- [ ] Upload real product photos, PDFs, certificates and the catalogue
- [ ] Have a native speaker review the Arabic and French text (`src/lib/i18n.ts`)
- [ ] Legal review of Privacy and Terms
- [ ] Set SMTP and send a test inquiry; set Maps, Analytics and Search Console keys

## Where things are

```
src/app/[lang]/        public pages (one folder per page)
src/app/admin/         admin panel (actions.ts = all admin save/delete logic)
src/app/api/           inquiry + authenticity endpoints
src/lib/catalogue.ts   catalogue queries, search, matching, CSV import
src/lib/i18n.ts        all EN / FR / AR interface text
src/app/globals.css    base layout styles
src/app/theme.css      Bravero look (colours, fonts, hero, regional map, cards)
public/media/          legacy globe video files (no longer used by the public pages)
public/images/         hero caliper image and social-share image
src/components/Logo.tsx  logo mark (SVG) — replace with the final artwork if needed
db/schema.sql          database tables
data/                  sample CSV / JSON loaded by `npm run db:seed`
```

Italian product names, news copy, and homepage hero overrides can be edited in Admin. The Italian news page shows only published stories with both an Italian title and body. The sample stories suv-range and trade-show still need Italian copy; add it in Admin before publishing them in Italian.
