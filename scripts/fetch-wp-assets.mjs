import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('public/assets');
const PROJECTS_DIR = path.resolve('public/assets/projects');
const SCRAPE_OUT = path.resolve('src/data/scrapedProjects.json');

await mkdir(PROJECTS_DIR, { recursive: true });
await mkdir(path.dirname(SCRAPE_OUT), { recursive: true });

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function downloadFile(url, dest) {
  if (existsSync(dest)) return true;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) {
      console.warn(`SKIP ${res.status}: ${url}`);
      return false;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(dest, buf);
    return true;
  } catch (e) {
    console.warn(`ERR downloading ${url}:`, e.message);
    return false;
  }
}

function decodeHtml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isThumb(url) {
  return /-\d+x\d+\.(jpg|jpeg|png|webp)$/i.test(url) || /\/thumbs\//i.test(url);
}

// 1. Download core brand/trust/equipment images
const coreAssets = [
  ['logo.png', 'https://roadsafetysolutionbd.com/wp-content/uploads/2026/03/Road-Safety-solutions-logo-1024x362.png'],
  ['icon.png', 'https://roadsafetysolutionbd.com/wp-content/uploads/2026/03/Road-Safety-solutions-icon-150x150.png'],
  ['hero-marking.png', 'https://roadsafetysolutionbd.com/wp-content/uploads/2026/04/Expertise-in-Safety-image.png'],
  ['rhd-logo.png', 'https://roadsafetysolutionbd.com/wp-content/uploads/2026/04/RHD-logo.png'],
  ['lged-logo.png', 'https://roadsafetysolutionbd.com/wp-content/uploads/2026/04/LGED-logo.png'],
  ['equip-kettle.jpg', 'https://roadsafetysolutionbd.com/wp-content/uploads/2026/04/Single-cylinder-hot-melt-kettle.jpg'],
  ['equip-machine.jpg', 'https://roadsafetysolutionbd.com/wp-content/uploads/2026/04/Road-Marking-Machine.jpg'],
  ['equip-blower.jpg', 'https://roadsafetysolutionbd.com/wp-content/uploads/2026/04/Cordless-Blower.jpg'],
];

for (const [name, url] of coreAssets) {
  const ok = await downloadFile(url, path.join(OUT_DIR, name));
  console.log(`CORE ${name}: ${ok ? 'OK' : 'MISSING'}`);
}

// 2. Parse post-sitemap.xml for all project URLs + images
const sitemap = await fetchText('https://roadsafetysolutionbd.com/post-sitemap.xml');
const urlBlocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);

const projects = [];

for (let i = 0; i < urlBlocks.length; i++) {
  const block = urlBlocks[i];
  const locMatch = block.match(/<loc>(.*?)<\/loc>/);
  const modMatch = block.match(/<lastmod>(.*?)<\/lastmod>/);
  if (!locMatch) continue;
  const pageUrl = locMatch[1].trim();
  const slug = pageUrl.replace(/^https?:\/\/[^/]+\/|\/$/g, '');
  const lastmod = modMatch ? modMatch[1].slice(0, 10) : '2026-04-24';
  const rawImgs = [...block.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map((m) => m[1].trim());
  const uniqueImgs = [...new Set(rawImgs.filter((u) => !isThumb(u)))];

  // Fetch post HTML for title & paragraphs
  let title = slug.replace(/-/g, ' ');
  let paragraphs = [];
  let extraImgs = [];
  try {
    const html = await fetchText(pageUrl);
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1) title = decodeHtml(h1[1].replace(/<[^>]+>/g, ''));

    // Grab main entry/widget text
    const pMatches = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => decodeHtml(m[1].replace(/<[^>]+>/g, '')))
      .filter(
        (t) =>
          t.length > 35 &&
          !/specializes in Thermoplastic Road Marking|All Rights Reserved|10 cent Agency|Kashinathpur|Holding 4509/i.test(t)
      );
    paragraphs = [...new Set(pMatches)].slice(0, 4);

    // Also inspect image links in content
    const contentImgs = [...html.matchAll(/https:\/\/roadsafetysolutionbd\.com\/wp-content\/uploads\/2026\/[^"'\s)]+\.(?:jpg|jpeg|png|webp)/gi)]
      .map((m) => m[0])
      .filter((u) => !isThumb(u) && !/logo|icon|mobile|communication|location|RHD|LGED|kettle|blower|machine|Expertise/i.test(u));
    extraImgs = contentImgs;
  } catch (e) {
    console.warn(`ERR page ${pageUrl}:`, e.message);
  }

  const allImgUrls = [...new Set([...uniqueImgs, ...extraImgs])].slice(0, 5);
  const localImgs = [];
  for (let j = 0; j < allImgUrls.length; j++) {
    const imgUrl = allImgUrls[j];
    const ext = (path.extname(new URL(imgUrl).pathname) || '.jpg').toLowerCase();
    const fileName = `${slug}-${j + 1}${ext}`;
    const ok = await downloadFile(imgUrl, path.join(PROJECTS_DIR, fileName));
    if (ok) localImgs.push(`/assets/projects/${fileName}`);
  }

  projects.push({ slug, title, lastmod, paragraphs, images: localImgs });
  console.log(`PROJ [${i + 1}/${urlBlocks.length}] ${slug} (${localImgs.length} imgs)`);
}

await writeFile(SCRAPE_OUT, JSON.stringify(projects, null, 2), 'utf8');
console.log(`DONE -> ${SCRAPE_OUT} (${projects.length} projects)`);
