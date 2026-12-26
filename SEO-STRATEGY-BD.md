# SEO Strategy & Keyword Research — Road Marking BD (`roadsafetysolutionbd.com`)

> **Important Note on Rankings:** No honest SEO setup can *guarantee* #1 overnight — rankings depend on technical SEO + content relevance + local authority + backlinks + reviews. This project now implements **full technical, bilingual on-page, and structured-data SEO** designed to outrank local competitors systematically once live on `roadsafetysolutionbd.com`.

*(While on Vercel preview `road-safety-solution-bd.vercel.app`, `X-Robots-Tag: noindex, nofollow` is intentionally enabled so Google doesn't penalize your real domain as duplicate content!)*

---

## 1. Competitor Snapshot (Bangladesh Market)
| Competitor | Strengths | Gaps We Can Beat |
| :--- | :--- | :--- |
| **Asad Enterprise (`Road Marking BD`)** | Strong exact brand match, Dhaka base | Weak Bangla SEO, fewer modern project case studies outside Dhaka |
| **FTSL (`ftsl-bd.com`)** | Turnkey highway services | Minimal district-level project pages |
| **Rainbow Paints / RFL / Elite** | Dominate `"paint price"` retail searches | They sell *paint bags*, NOT turnkey RHD/LGED marking execution |

**Biggest Winning Edge:** Almost **no** road marking contractor in Bangladesh properly targets **Bangla keywords** + **district-level RHD/LGED project pages** (Naogaon, Bogura, Rajshahi, Pabna, etc.) + **FAQ pricing intent**!

---

## 2. Target Keyword Research — English

| Keyword | Search Intent | Competition | Priority | Where Targeted |
| :--- | :--- | :--- | :--- | :--- |
| **`Road Marking BD`** | Commercial / Brand | High | **P1 (Implemented)** | `<title>`, `<h1>`, Meta, JSON-LD `alternateName`, FAQ |
| **`Thermoplastic Road Marking`** | Commercial | High | **P1 (Implemented)** | `<title>`, `<h1>`, Services, FAQ, JSON-LD `Service` |
| **`Road Marking`** | Broad / Commercial | High | **P1 (Implemented)** | `<title>`, `<h1>`, Nav/Footer, Schema |
| `Thermoplastic Road Marking Bangladesh` | High-intent Buyer | Medium | **P1 (Implemented)** | `<title>`, Meta Description, Project Pages |
| `Road Marking Contractor Bangladesh` | Ready-to-Hire | **Low–Med** | **High Opportunity** | Meta, About, Project Detail Pages |
| `Road Marking Price in Bangladesh` / `Cost per sq ft` | Pre-Quote Buyer | **Low** | **High Opportunity** | FAQ Section + `FAQPage` Schema (add dedicated pricing guide post!) |
| `Car Park Line Marking Bangladesh` / `Dhaka` | Commercial Buyer | **Low** | **High Opportunity** | Services, Contact, dedicated landing page idea |
| `Factory Floor Safety Marking Bangladesh` | Industrial Buyer | **Low** | **High Opportunity** | Services, Contact, dedicated landing page idea |
| `RHD LGED Road Marking Contractor` | Tender / Subcontract | **Very Low** | **Huge Advantage** | Hero Badge, Trust Strip, Testimonials, Projects |
| `Traffic Sign Supply and Installation Bangladesh` | Commercial | **Low–Med** | **Medium** | Services, Footer, Schema |

---

## 3. Target Keyword Research — Bangla (বাংলা)

Because Bangla searches in construction/contracting have **very low SEO competition** on Google, ranking #1–#3 for Bangla terms is the **fastest path to real phone calls & WhatsApp leads**:

| Bangla Keyword | Meaning | Intent | Priority |
| :--- | :--- | :--- | :--- |
| **`থার্মোপ্লাস্টিক রোড মার্কিং`** | Thermoplastic road marking | High-intent service | **P1 (Implemented)** |
| **`রোড মার্কিং বাংলাদেশ`** | Road marking Bangladesh | Commercial | **P1 (Implemented)** |
| **`রোড মার্কিং ঠিকাদার`** | Road marking contractor | Ready-to-hire | **P1 (Implemented)** |
| **`রাস্তায় দাগ দেওয়ার কাজ`** | Road line painting/marking work | Natural everyday search | **P1 (Implemented)** |
| **`রোড মার্কিং খরচ`** / **`দাম`** | Road marking cost / price | Buyer ready for quote | **P1 (Implemented in FAQ)** |
| **`জেব্রা ক্রসিং মার্কিং`** | Zebra crossing marking | Municipal/School/Hospital | **P1 (Implemented)** |
| **`পার্কিং লাইন মার্কিং`** | Parking line marking | Commercial plazas/flats | **P1 (Implemented)** |
| **`ফ্যাক্টরি ফ্লোর মার্কিং`** | Factory floor safety marking | Industrial/garments | **P2 (Implemented in FAQ)** |
| **`ট্রাফিক সাইন সরবরাহ ও স্থাপন`** | Traffic sign supply & install | RHD/LGED tenders | **P1 (Implemented)** |

---

## 4. Technical SEO Already Built Into This Project
- [x] Keyword-optimized `<title>`, `<meta name="description">`, `geo.region="BD"`, `og:locale="en_BD"`, `og:locale:alternate="bn_BD"`
- [x] **Dynamic `SEOHead.tsx`**: Updates title, description, OpenGraph, Twitter card, and canonical URL on every route & EN/বাংলা toggle
- [x] **Rich `@graph` JSON-LD**: `HomeAndConstructionBusiness` / `LocalBusiness` (both Pabna & Naogaon offices), `Service` catalog, `WebSite` + `SearchAction`, and `FAQPage`
- [x] **Dynamic `/sitemap.xml`** (`backend/sitemap.php`): Auto-adds every new project & compressed WebP image published from `/admin`
- [x] **`backend/seo-shell.php`**: Injects project-specific meta tags & `BreadcrumbList` JSON-LD for Googlebot/WhatsApp/Facebook link previews on `srhostbd.com`
- [x] **All 15 WordPress `301` redirects** preserved in `public/.htaccess`
- [x] **Fast WebP + Thumbnails** (improves Core Web Vitals / LCP — a direct Google ranking factor!)

---

## 5. Action Plan to Reach #1 on Google (After Launching on `roadsafetysolutionbd.com`)
1. **Verify Google Search Console** (via DNS TXT record in `srhostbd.com` cPanel) and submit `https://roadsafetysolutionbd.com/sitemap.xml`.
2. **Optimize Google Business Profile (HUGE local #1 factor!)**:
   - Claim/create profiles for **Pabna** and **Naogaon** (category: *Road Construction Company* / *Paving Contractor*).
   - Upload 20+ real field photos and ask 10+ LGED/RHD/private clients for **5-star reviews mentioning "thermoplastic road marking"**.
3. **Publish 2–4 New Projects Every Month** via your `/admin` Facebook-style panel — include **district names** (e.g., *Dhaka, Rajshahi, Bogura, Sirajganj, Pabna, Naogaon*) in titles so you win dozens of local searches automatically.
4. **Create 2 High-Intent SEO Pages/Posts (Optional Phase 2)**:
   - `/pricing-guide` — *"Thermoplastic Road Marking Price in Bangladesh (2026–2027 Guide)"* (targets `"price"`, `"cost"`, `"রোড মার্কিং খরচ"`).
   - Dedicated Bangla URLs (e.g., `/bn/...`) — right now the EN/BN toggle translates client-side; creating true `/bn/` routes on Stage 2 (`srhostbd.com`) lets Google index **both** English and Bangla versions separately!
5. **Local Backlinks & Citations**: List `roadsafetysolutionbd.com` with consistent Name/Address/Phone on Bangladesh business directories, Facebook Page, LinkedIn Page, and YouTube Shorts showing your hot-melt machine in action!
