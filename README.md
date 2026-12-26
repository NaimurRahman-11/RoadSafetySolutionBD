# Road Safety Solutions — Modern React Website

Modern React + TypeScript + Tailwind CSS replacement for [roadsafetysolutionbd.com](https://roadsafetysolutionbd.com/) with:
- **Bilingual English / বাংলা (Bangla)** toggle across the site
- **Modern Projects Gallery & Featured Carousel** (default top 6 bookmarked projects + *View All Projects*)
- **Facebook-Post-Like Admin Panel (`/admin`)** with multi-image drag-and-drop **automatic WebP compression**, **one-click Bookmark/Star** controls, Featured carousel reordering, **Quote Inquiries Inbox**, and **Site Settings**
- **Two-stage data architecture** via `VITE_STORAGE_MODE`:
  - `local` (**Stage 1 — Vercel Client Demo**): Uses `IndexedDB` (compressed WebP photos) + `localStorage` (metadata, bookmarks, inquiries, settings), pre-seeded with all 15 real projects.
  - `api` (**Stage 2 — `srhostbd.com` Production**): Connects seamlessly to PHP 8.x REST API + MySQL with dynamic `/sitemap.xml`, `seo-shell.php`, GA4, and `301` redirects from all 15 legacy WordPress URLs.

## Local Development

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`.  
Open `http://localhost:5173/admin` and click **One-Click Demo Admin Login** to test posting projects, compressing images, bookmarking favorites, and managing inquiries.

## Stage 1 — Deploy Demo to Vercel

1. Push this repo to GitHub (`github.com/NaimurRahman-11`).
2. Import the repo into [Vercel](https://vercel.com/).
3. Set Environment Variable: `VITE_STORAGE_MODE=local`.
4. Deploy! `vercel.json` handles SPA rewrites and adds `X-Robots-Tag: noindex, nofollow` so Google will not index the temporary preview URL.

## Stage 2 — Move to `srhostbd.com` (MySQL)

1. Back up the existing WordPress `public_html/` and MySQL database in cPanel.
2. Create a MySQL database/user in cPanel and import `backend/database/schema.sql`.
3. Set `.env.production` with `VITE_STORAGE_MODE=api`, `VITE_API_BASE_URL=/api`, and `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX`.
4. Run `npm run build` and upload `dist/`, `backend/api/`, `backend/sitemap.php`, `public/.htaccess`, and `public/robots.txt` to `public_html/`.
5. Keep DB credentials outside `public_html/` in `/home/<cpaneluser>/rss-config.php`.
6. Submit `https://roadsafetysolutionbd.com/sitemap.xml` in Google Search Console.

Developed by **10 cent Agency**.
