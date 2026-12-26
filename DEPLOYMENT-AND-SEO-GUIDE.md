# Production Deployment & SEO Launch Guide
## Road Safety Solutions (`roadsafetysolutionbd.com`) on SR Host BD

> **Purpose:** Keep this file as your exact step-by-step checklist once your client approves the Vercel demo (`https://road-safety-solution-bd.vercel.app`) and you are ready to replace WordPress on **`roadsafetysolutionbd.com`**.

---

## 1. Your Current SR Host BD Hosting Audit

From your SR Host BD client area screenshot:

| Item | Value | Status / Notes |
| :--- | :--- | :--- |
| **Hosting Plan** | **Cloud Business 20 GB NVMe Hosting** (`Reboot nvme ssd hosting`) | Excellent — plenty of speed & capacity! |
| **Primary Domain** | `www.roadsafetysolutionbd.com` | Already attached to cPanel |
| **Disk Usage** | `3,194 MB / 20,480 MB` (**16% used**, ~17.3 GB free) | Old WordPress uses ~3.2 GB; our new React + WebP site uses **~10 MB**! |
| **Bandwidth** | **Unlimited** (`198.44 MB` used this month) | Zero traffic cap worries |
| **Control Panel** | **cPanel** (LiteSpeed, File Manager, MySQL/phpMyAdmin, Email, AutoSSL) | Ideal for React + PHP 8.x + MySQL |

> **Before Launch Day (Stage 2 Prep):**
> Currently the repo has `backend/database/schema.sql`, `backend/sitemap.php`, `backend/seo-shell.php`, `backend/uploads/.htaccess`, and `public/.htaccess` ready. When your client approves the demo, ask me to generate the remaining `backend/api/*.php` endpoints (`auth.php`, `projects.php`, `images.php`, `gallery.php`, `inquiries.php`, `settings.php`, `db.php`, `config.php`) and `seed-projects.sql` for all 15 existing projects so everything uploads together in one bundle.

---

## 2. Step-by-Step Deployment to `roadsafetysolutionbd.com` (cPanel)

### Step 1: Full Backup First (Safety Net — Do NOT Skip!)
1. Log in to **SR Host BD** → click **Log in to cPanel** on the left sidebar.
2. Open **Backup Wizard** (or **Backup**) → download a **Full Account Backup** (or separately download `public_html` zip + your WordPress MySQL database from **phpMyAdmin → Export**).
3. Save that backup safely on your computer/Google Drive.

> **IMPORTANT — Keep Your Emails Safe!**  
> Do **NOT** delete `mail/`, `.cpanel/`, or touch your **Email Accounts / Forwarders / MX records**. Only replace website files inside **`public_html/`**.

---

### Step 2: Create the New MySQL Database in cPanel
1. In cPanel, open **MySQL® Databases** (or **Manage My Databases**).
2. Under **Create New Database**, create a database (e.g., `cpaneluser_rss`).
3. Under **MySQL Users → Add New User**, create a user (e.g., `cpaneluser_rssuser`) with a **strong generated password**. Save the exact DB name, username, and password!
4. Under **Add User To Database**, select both and click **Add → ALL PRIVILEGES → Make Changes**.
5. Open **phpMyAdmin** → click the new database (`cpaneluser_rss`) → **Import** tab → upload:
   - `backend/database/schema.sql`
   - *(Stage 2)* `backend/database/seed-projects.sql` (pre-loads your 15 real projects!)

---

### Step 3: Create `rss-config.php` Outside `public_html/` (Secure!)
1. Open cPanel → **File Manager**.
2. Go to your **home folder** (`/home/<your-cpanel-username>/` — **one level ABOVE `public_html/`**, so nobody on the web can ever read your DB password!).
3. Click **+ File** → name it **`rss-config.php`** → paste and fill in your real details:

```php
<?php
return [
    'db_host' => 'localhost',
    'db_name' => 'cpaneluser_rss',       // Replace with your cPanel DB name
    'db_user' => 'cpaneluser_rssuser',   // Replace with your cPanel DB user
    'db_pass' => 'YOUR_STRONG_PASSWORD', // Replace with your DB password
    'site_url' => 'https://roadsafetysolutionbd.com',
    'admin_email' => 'roadsafetysolutions.milon@gmail.com',
];
```

---

### Step 4: Build the React App for Production (MySQL Mode)
On your computer, create `.env.production` in the project root:

```env
VITE_STORAGE_MODE=api
VITE_API_BASE_URL=/api
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
VITE_SITE_URL=https://roadsafetysolutionbd.com
```

Then run:
```bash
npm run build
```
This outputs the optimized production website inside the **`dist/`** folder.

> **Verify `robots.txt` is clean:** `public/robots.txt` already allows Google and points to `https://roadsafetysolutionbd.com/sitemap.xml` (blocking only `/admin` and `/api/`).

---

### Step 5: Test First on a Staging Subdomain (Recommended, Zero Downtime!)
1. In cPanel → **Domains** → **Create A New Domain**: `staging.roadsafetysolutionbd.com`.
2. Upload everything to that staging folder first and test `/`, `/projects`, `/gallery`, `/admin`, posting a project, uploading compressed photos, and Contact form email delivery.
3. Once verified 100%, proceed to Step 6!

---

### Step 6: Replace WordPress Cleanly in `public_html/`
1. In cPanel → **File Manager**, create a private archive folder **outside** `public_html/`:
   - `/home/<your-cpanel-username>/old-wordpress-backup/`
2. Open **`public_html/`**, select all old WordPress files (`wp-admin`, `wp-content`, `wp-includes`, `wp-*.php`, `index.php`, old `.htaccess`, etc.), and **Move** them to `/home/<your-cpanel-username>/old-wordpress-backup/`.
   - *(Keep `.well-known/` if present — AutoSSL uses it!)*
   - *(Do NOT touch `mail/` or email folders.)*
3. Upload the new website into **`public_html/`**:
   - **Contents** of `dist/` (`index.html`, `assets/`, `robots.txt`, `.htaccess`) — *make sure "Show Hidden Files (dotfiles)" is enabled in cPanel File Manager Settings so `.htaccess` is visible!*
   - `backend/api/` → `public_html/api/`
   - `backend/sitemap.php` → `public_html/sitemap.php`
   - `backend/seo-shell.php` → `public_html/seo-shell.php`
   - `backend/uploads/.htaccess` → `public_html/uploads/.htaccess`
   - Folder `public_html/uploads/projects/` (permissions `755`)
4. **Verify PHP Version:** In cPanel → **MultiPHP Manager**, make sure `roadsafetysolutionbd.com` is on **PHP 8.2 or 8.3** (with `pdo_mysql`, `gd`, `fileinfo` extensions enabled — standard on SR Host BD!).

---

### Step 7: Check SSL, Redirects & Live Smoke Test
1. In cPanel → **SSL/TLS Status**, confirm **AutoSSL** shows a green padlock on both `roadsafetysolutionbd.com` and `www.roadsafetysolutionbd.com` (if not, click **Run AutoSSL**).
2. Check these URLs in an **Incognito browser**:
   - `https://roadsafetysolutionbd.com/` → Loads fast with new React UI & WebP images.
   - `https://roadsafetysolutionbd.com/sitemap.xml` → Displays valid XML containing all pages & published projects with `<image:image>` tags.
   - `https://roadsafetysolutionbd.com/robots.txt` → Shows `Sitemap: https://roadsafetysolutionbd.com/sitemap.xml`.
   - `https://roadsafetysolutionbd.com/project-at-sapahar-lged-naogaon/` → **Automatically `301` redirects** to `/projects/project-at-sapahar-lged-naogaon` (preserving Google rankings!).
   - `https://roadsafetysolutionbd.com/admin` → Logs in with real MySQL password; posting a project saves to DB & updates `/sitemap.xml` instantly!
3. **Remove the temporary Vercel demo** (or keep it protected/unpublished) so Google never sees two copies of the site.

### Quick 2-Minute Rollback (If Ever Needed)
If anything unexpected happens on launch day, simply move the new files out of `public_html/` into `/new-site-temp/` and move `/old-wordpress-backup/*` back into `public_html/` — the old WordPress site comes back online immediately because its database wasn't deleted!

---

## 3. SEO Visibility — Everything You Need to Submit After Launch

Yes! Even with perfect on-page SEO & schema, **you must manually submit a few free tools** so Google discovers, trusts, and ranks your site quickly:

### ✅ 1. Google Search Console (MOST IMPORTANT — Mandatory)
1. Go to [search.google.com/search-console](https://search.google.com/search-console).
2. Add Property → Choose **Domain** → enter `roadsafetysolutionbd.com`.
3. Copy the **TXT verification record** Google gives you.
4. In SR Host BD cPanel → **Zone Editor** → `roadsafetysolutionbd.com` → **Manage → Add Record → TXT**:
   - Name: `roadsafetysolutionbd.com.`
   - Record: paste the `google-site-verification=...` value.
5. Click **Verify** in Google Search Console.
6. Go to **Sitemaps** (left menu) → submit:
   ```
   sitemap.xml
   ```
   *(Full URL: `https://roadsafetysolutionbd.com/sitemap.xml`)*
7. Use **URL Inspection** at the top to click **Request Indexing** on:
   - `https://roadsafetysolutionbd.com/`
   - `https://roadsafetysolutionbd.com/projects`
   - `https://roadsafetysolutionbd.com/gallery`
   - `https://roadsafetysolutionbd.com/equipments`
   - `https://roadsafetysolutionbd.com/contact`
8. Check **Page Indexing**, **Core Web Vitals**, and **404 errors** weekly for the first 30 days.

### ✅ 2. Google Business Profile (Huge for #1 Local Search & Google Maps!)
1. Go to [business.google.com](https://business.google.com/).
2. Create or claim verified listings for **both offices**:
   - **Road Safety Solutions — Pabna** (`Kashinathpur, Aminpur, Pabna`)
   - **Road Safety Solutions — Naogaon** (`Holding 4509-5073, Jail Intersection, Bypass Road, Naogaon`)
3. Primary category: **Road Construction Company** (add secondary: *Paving Contractor*, *Traffic Sign Supplier* if available).
4. Add exact website `https://roadsafetysolutionbd.com/`, phone `01710-400780`, business hours, and **20+ real field photos**.
5. Ask 10–15 real clients / engineers / partners to leave **5-star Google Reviews** naturally mentioning *"thermoplastic road marking"* or *"road marking service"*.

### ✅ 3. Google Analytics 4 (GA4 — Track Visitors, Calls & Leads)
1. Go to [analytics.google.com](https://analytics.google.com/) → create account & property for `roadsafetysolutionbd.com`.
2. Add a **Web Data Stream** → copy your **Measurement ID** (`G-XXXXXXXXXX`).
3. Put it in `.env.production` (`VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX`) before building for cPanel.
4. Once live, open **GA4 → Realtime** and test clicking your Phone number, WhatsApp icon, and submitting the Contact form — our code already tracks:
   - `page_view` (all public routes; `/admin` is automatically excluded!)
   - `phone_click`
   - `whatsapp_click`
   - `quote_submit`
   - `project_view`
   - `gallery_lightbox_open`

### ✅ 4. Bing Webmaster Tools (Bonus Traffic — Takes 2 Minutes)
1. Go to [bing.com/webmasters](https://www.bing.com/webmasters).
2. Click **Import from Google Search Console** → automatically pulls your verified site & sitemap (covers **Bing, Yahoo, DuckDuckGo, and Microsoft Copilot**).

### ✅ 5. Test Rich Results & Social Link Previews
1. **Google Rich Results Test:** [search.google.com/test/rich-results](https://search.google.com/test/rich-results) → test `https://roadsafetysolutionbd.com/` to confirm `LocalBusiness`, `Service`, and `FAQPage` schemas show green checkmarks.
2. **Facebook / WhatsApp Preview Debugger:** [developers.facebook.com/tools/debug](https://developers.facebook.com/tools/debug/) → paste a project link like `https://roadsafetysolutionbd.com/projects/project-at-sapahar-lged-naogaon` and click **Scrape Again** to verify the real project photo, title, and description appear!
3. **PageSpeed Insights:** [pagespeed.web.dev](https://pagespeed.web.dev/) → check mobile & desktop scores (aim for **90+** Performance & **95–100** SEO).

### ✅ 6. Monthly Growth Habits That Actually Win #1
- **Post 2–4 new projects per month** via `/admin` with **district names + service keywords** in the title (e.g., *"Thermoplastic Road Marking at Sirajganj RHD Highway"*). Every post auto-updates `/sitemap.xml`!
- **Add a dedicated Pricing Guide page** later targeting `"thermoplastic road marking price in Bangladesh"` / `"রোড মার্কিং খরচ"` (highest-converting search term in BD!).
- **Consistent social citations:** Create/link Facebook Page, YouTube Shorts (30-sec clips of your hot-melt kettle & marking crew!), and LinkedIn Page all linking back to `https://roadsafetysolutionbd.com/`.
- **Optional Stage 2 SEO boost:** Add true crawlable Bangla URLs (`/bn/`, `/bn/projects`, etc.) so Google indexes **both English & Bangla pages separately** — massive opportunity because almost zero competitors rank well for Bangla road-marking keywords!

---

## Quick Reference — Related Project Docs
- Full Keyword Research (EN + বাংলা): [SEO-STRATEGY-BD.md](./SEO-STRATEGY-BD.md)
- Database Schema: [backend/database/schema.sql](./backend/database/schema.sql)
- Dynamic XML Sitemap: [backend/sitemap.php](./backend/sitemap.php)
- SEO Meta Shell (OG + Breadcrumbs): [backend/seo-shell.php](./backend/seo-shell.php)
- Apache/LiteSpeed `.htaccess` & 15 WordPress `301` Redirects: [public/.htaccess](./public/.htaccess)
