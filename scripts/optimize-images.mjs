import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ASSETS_DIR = path.resolve('public/assets');
const PROJECTS_DIR = path.resolve('public/assets/projects');

let beforeBytes = 0;
let afterBytes = 0;

async function convertSingle(filePath, outPath, maxWidth, quality, removeOld = true) {
  const stat = await fs.stat(filePath);
  beforeBytes += stat.size;
  await sharp(filePath)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toFile(outPath);
  const newStat = await fs.stat(outPath);
  afterBytes += newStat.size;
  if (removeOld && filePath !== outPath) {
    await fs.unlink(filePath);
  }
  return { from: stat.size, to: newStat.size };
}

// 1. Core assets
const coreConfigs = [
  ['logo.png', 'logo.webp', 480, 88, false],
  ['hero-marking.png', 'hero-marking.webp', 1280, 78, true],
  ['rhd-logo.png', 'rhd-logo.webp', 260, 85, true],
  ['lged-logo.png', 'lged-logo.webp', 260, 85, true],
  ['equip-kettle.jpg', 'equip-kettle.webp', 800, 76, true],
  ['equip-machine.jpg', 'equip-machine.webp', 800, 76, true],
  ['equip-blower.jpg', 'equip-blower.webp', 800, 76, true],
];

for (const [src, dst, maxW, q, rm] of coreConfigs) {
  const srcPath = path.join(ASSETS_DIR, src);
  try {
    await fs.access(srcPath);
    const r = await convertSingle(srcPath, path.join(ASSETS_DIR, dst), maxW, q, rm);
    console.log(`CORE ${src} -> ${dst}: ${Math.round(r.from / 1024)} KB -> ${Math.round(r.to / 1024)} KB`);
  } catch {
    console.log(`SKIP core ${src}`);
  }
}

// Also shrink logo.png slightly as fallback if still kept
try {
  const tmpLogo = path.join(ASSETS_DIR, 'logo-tmp.png');
  await sharp(path.join(ASSETS_DIR, 'logo.png'))
    .resize({ width: 480, withoutEnlargement: true })
    .png({ compressionLevel: 9, palette: true })
    .toFile(tmpLogo);
  await fs.rename(tmpLogo, path.join(ASSETS_DIR, 'logo.png'));
} catch {
  // ignore
}

// 2. Project photos -> full .webp (max 1200px, q74) + -thumb.webp (max 520px, q70)
const files = await fs.readdir(PROJECTS_DIR);
const urlMap = new Map();

for (const name of files) {
  if (name.endsWith('.webp')) continue;
  if (!/\.(jpg|jpeg|png)$/i.test(name)) continue;

  const srcPath = path.join(PROJECTS_DIR, name);
  const base = name.replace(/\.(jpg|jpeg|png)$/i, '');
  const fullName = `${base}.webp`;
  const thumbName = `${base}-thumb.webp`;
  const fullPath = path.join(PROJECTS_DIR, fullName);
  const thumbPath = path.join(PROJECTS_DIR, thumbName);

  const stat = await fs.stat(srcPath);
  beforeBytes += stat.size;

  await sharp(srcPath)
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 74, effort: 5 })
    .toFile(fullPath);

  await sharp(srcPath)
    .rotate()
    .resize({ width: 520, withoutEnlargement: true })
    .webp({ quality: 68, effort: 5 })
    .toFile(thumbPath);

  const fullStat = await fs.stat(fullPath);
  const thumbStat = await fs.stat(thumbPath);
  afterBytes += fullStat.size + thumbStat.size;

  await fs.unlink(srcPath);

  urlMap.set(`/assets/projects/${name}`, {
    url: `/assets/projects/${fullName}`,
    thumbUrl: `/assets/projects/${thumbName}`,
    sizeKb: Math.max(1, Math.round(fullStat.size / 1024)),
  });

  console.log(
    `PROJ ${name}: ${Math.round(stat.size / 1024)} KB -> full ${Math.round(fullStat.size / 1024)} KB + thumb ${Math.round(thumbStat.size / 1024)} KB`
  );
}

// 3. Rewrite src/data/seedProjects.ts to point directly to WebP full + thumb
let seed = await fs.readFile('src/data/seedProjects.ts', 'utf8');

seed = seed
  .replaceAll('/assets/hero-marking.png', '/assets/hero-marking.webp')
  .replaceAll('/assets/rhd-logo.png', '/assets/rhd-logo.webp')
  .replaceAll('/assets/lged-logo.png', '/assets/lged-logo.webp')
  .replaceAll('/assets/equip-kettle.jpg', '/assets/equip-kettle.webp')
  .replaceAll('/assets/equip-machine.jpg', '/assets/equip-machine.webp')
  .replaceAll('/assets/equip-blower.jpg', '/assets/equip-blower.webp');

for (const [oldUrl, info] of urlMap.entries()) {
  const esc = oldUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blockRegex = new RegExp(`"url": "${esc}",\\s*"thumbUrl": "${esc}",`, 'g');
  seed = seed.replace(
    blockRegex,
    `"url": "${info.url}",\n        "thumbUrl": "${info.thumbUrl}",\n        "sizeKb": ${info.sizeKb},`
  );
}

await fs.writeFile('src/data/seedProjects.ts', seed, 'utf8');

console.log(
  `\nTOTAL: ${(beforeBytes / 1024 / 1024).toFixed(2)} MB -> ${(afterBytes / 1024 / 1024).toFixed(2)} MB (incl. thumbs!)`
);
