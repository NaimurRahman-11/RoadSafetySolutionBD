# Production Launch Guide — SR Host BD (`roadsafetysolutionbd.com`)

> **Everything is now built and packaged!** You do **not** need to write any PHP or SQL code — just follow these steps to upload **`deploy-cpanel.zip`** to your **Cloud Business 20 GB NVMe** cPanel hosting.

---

## What's Already Ready for You

| File / Folder | Purpose |
| :--- | :--- |
| **`deploy-cpanel.zip`** (or **`deploy-cpanel/`**) | Complete upload-ready website (`9.04 MB`, **131 files**, Linux-safe `/` paths) for `public_html/`: React production build (`VITE_STORAGE_MODE=api`), compressed WebP assets, colorful project cards, `5.00 mm – 7.00 mm` specs, hidden `/admin` (with filters, sorting, pagination, toasts & delete confirmation modal), PHP 8.x REST API (`/api/`), `sitemap.php`, `seo-shell.php`, `create-admin.php`, `.htaccess` (all **15 WordPress `301` redirects** + gzip + caching), `robots.txt`, and `/uploads/projects/`. |
| **`backend/database/schema.sql`** | Creates all MySQL tables (`admin_users`, `projects`, `project_images`, `inquiries`, `site_settings`) including all 3 phone numbers (`01710-400780`, `01814-464683`, `01611-248700`). |
| **`backend/database/seed-projects.sql`** | Pre-loads all **15 existing real projects** + **50+ compressed WebP photos & thumbnails**. |
| **`backend/rss-config.sample.php`** | Template for your secure DB config file placed **above** `public_html/`. |

> **Dual-Layer Internal Image Compression (Guaranteed Fast):**
> Every photo your client uploads in `/admin` is compressed **twice automatically**:
> 1. **Inside the browser** before upload (`max 1400px` WebP full ~70–180 KB + `560px` thumbnail ~18–45 KB — slashes 5–10 MB phone photos by ~90–97%!)
> 2. **Inside the server** (`api/images.php` via PHP GD) — validates real MIME type, rotates EXIF, strips metadata, re-encodes to WebP full + thumbnail, and saves safe randomized filenames in `/uploads/projects/`.

*(To rebuild `deploy-cpanel/` anytime later, just run `npm run build:cpanel`.)*

---

## Step-by-Step Publishing to SR Host BD (Takes ~10 Minutes)

### Step 1: Back Up WordPress First (Safety Net!)
1. Log in to **SR Host BD** → click **Log in to cPanel**.
2. Open **Backup Wizard** (or **Backup**) and download a backup of your current site & database.
3. **Never delete `mail/` or touch Email Accounts / Forwarders / MX records.**

---

### Step 2: Create the New MySQL Database & Import SQL
1. In cPanel, open **MySQL® Databases**.
2. Create a database (example: `cpaneluser_rss`).
3. Create a MySQL user (example: `cpaneluser_rssuser`) with a strong password — copy all 3 values!
4. Under **Add User To Database**, select both → **Add → ALL PRIVILEGES → Make Changes**.
5. Open **phpMyAdmin** → click your new database → **Import** tab:
   - First import **`backend/database/schema.sql`**
   - Then import **`backend/database/seed-projects.sql`** *(pre-loads all 15 projects!)*

---

### Step 3: Place `rss-config.php` OUTSIDE `public_html/`
1. In cPanel → **File Manager**, open your **home folder** (`/home/<your-cpanel-username>/` — one level **above** `public_html/`).
2. Click **+ File** → name it **`rss-config.php`** → paste and replace with your real DB details:

```php
<?php
return [
    'db_host' => 'localhost',
    'db_name' => 'cpaneluser_rss',
    'db_user' => 'cpaneluser_rssuser',
    'db_pass' => 'YOUR_STRONG_DB_PASSWORD',
    'site_url' => 'https://roadsafetysolutionbd.com',
    'admin_email' => 'roadsafetysolutions.milon@gmail.com',
];
```

---

### Step 4: Replace WordPress Files in `public_html/`
1. In cPanel → **File Manager**, create a folder **outside** `public_html/` named **`old-wordpress-backup`**.
2. Open **`public_html/`**, enable **Settings → Show Hidden Files (dotfiles)**, select all old WordPress files (`wp-admin`, `wp-content`, `wp-includes`, `wp-*.php`, `index.php`, old `.htaccess`), and **Move** them to `old-wordpress-backup`.
   - *Keep `.well-known/` if present (AutoSSL needs it!).*
3. Click **Upload** inside `public_html/` → upload **`deploy-cpanel.zip`**.
4. Right-click `deploy-cpanel.zip` → **Extract** directly into `public_html/`, then delete the `.zip` file.
5. Verify PHP version: cPanel → **MultiPHP Manager** → select `roadsafetysolutionbd.com` → choose **PHP 8.2 or 8.3** (with `pdo_mysql`, `gd`, and `fileinfo` enabled — standard on SR Host BD).
6. Confirm folder permissions: `public_html/uploads/projects` = **`755`**.

---

### Step 5: Create Your Real Admin Login (Then Delete Setup File!)
1. Visit **`https://roadsafetysolutionbd.com/create-admin.php`** in your browser.
2. Enter your **Admin Email** and a **strong password (min 8 chars)** → click **Create Admin Account**.
3. **CRITICAL SECURITY STEP:** Go back to cPanel File Manager → **DELETE `public_html/create-admin.php`** immediately!
4. Log in to your hidden live admin panel anytime at **`https://roadsafetysolutionbd.com/admin`**.

---

### Step 6: Verify SSL, Live Site & Redirects
1. cPanel → **SSL/TLS Status** → make sure AutoSSL shows green padlock on `roadsafetysolutionbd.com` & `www.roadsafetysolutionbd.com`.
2. Open in **Incognito**:
   - `https://roadsafetysolutionbd.com/` → Live new React website!
   - `https://roadsafetysolutionbd.com/sitemap.xml` → Live XML sitemap (auto-updates whenever you post from `/admin`!).
   - `https://roadsafetysolutionbd.com/robots.txt` → Points to `sitemap.xml`, blocks `/admin` & `/api/`.
   - `https://roadsafetysolutionbd.com/project-at-sapahar-lged-naogaon/` → Auto-redirects (`301`) to `/projects/project-at-sapahar-lged-naogaon`.
   - **60-Second Admin & MySQL Smoke Test:**
     1. Log in at **`/admin`** (hidden from public navigation).
     2. Create a test project with 2 large photos + pick cover photo → confirm WebP compression toast & live display.
     3. Toggle **Bookmark ⭐** ON/OFF → verify the Homepage Featured Carousel updates immediately.
     4. Test filters, sorting, and pagination (`6 / 10 / 20` per page).
     5. Delete the test project via the **confirmation modal** → verify delete toast & clean removal.
     6. Submit one test inquiry on **`/contact`** → verify it appears in **`/admin/inquiries`**.
3. *(Recommended)* Pause/delete the temporary Vercel demo project (`road-safety-solution-bd`) after cutover so only your real domain is online.

> **Note about Google Analytics (optional before rebuilding):**  
> If you want GA4 visitor tracking right away, create a property at [analytics.google.com](https://analytics.google.com/), add `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` to `.env.production`, run `npm run build:cpanel`, and upload the refreshed `deploy-cpanel.zip`.

---

## Step 7: Submit to Google Immediately After Going Live

1. **Google Search Console** ([search.google.com/search-console](https://search.google.com/search-console)):
   - Add Domain property: `roadsafetysolutionbd.com` → verify via **DNS TXT record** in cPanel → **Zone Editor**.
   - Under **Sitemaps**, submit: **`sitemap.xml`**.
   - Use **URL Inspection → Request Indexing** on `/`, `/projects`, `/gallery`, `/equipments`, and `/contact`.
2. **Google Business Profile** ([business.google.com](https://business.google.com/)):
   - Create/verify listings for **Pabna** and **Naogaon**, add website + 20+ site photos, and collect reviews mentioning *"thermoplastic road marking"*.
3. **Bing Webmaster Tools** ([bing.com/webmasters](https://www.bing.com/webmasters)):
   - Click **Import from Google Search Console** (1 click!).
4. **Verify Previews & Schema**:
   - Rich Results Test: [search.google.com/test/rich-results](https://search.google.com/test/rich-results)
   - WhatsApp/Facebook Preview Debugger: [developers.facebook.com/tools/debug](https://developers.facebook.com/tools/debug/)
   - Speed Check: [pagespeed.web.dev](https://pagespeed.web.dev/)

---

## Quick Rollback (If Ever Needed)
Move the new files out of `public_html/` into `new-temp/`, then move `old-wordpress-backup/*` back into `public_html/`. Your original WordPress site and database remain completely intact!
