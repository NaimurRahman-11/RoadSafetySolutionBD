import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'deploy-cpanel');

// 1. Parse SEED_PROJECTS from src/data/seedProjects.ts -> generate backend/database/seed-projects.sql
const seedTs = fs.readFileSync(path.join(ROOT, 'src/data/seedProjects.ts'), 'utf8');
const match = seedTs.match(/export const SEED_PROJECTS: Project\[\] = (\[[\s\S]*\]);/);
if (!match) {
  throw new Error('Could not parse SEED_PROJECTS array from src/data/seedProjects.ts');
}
const projects = JSON.parse(match[1]);

const sqlEscape = (val) => {
  if (val === null || val === undefined) return 'NULL';
  return "'" + String(val).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n') + "'";
};

let sql = `-- Auto-generated seed SQL for all ${projects.length} existing Road Safety Solutions projects\n`;
sql += `-- Import AFTER backend/database/schema.sql in phpMyAdmin\n\n`;
sql += `SET NAMES utf8mb4;\n\n`;

for (const p of projects) {
  sql += `INSERT INTO projects (title, slug, summary, description, location, district, client_type, service_type, completed_date, is_bookmarked, featured_order, status, created_at, updated_at)\n`;
  sql += `VALUES (${sqlEscape(p.title)}, ${sqlEscape(p.slug)}, ${sqlEscape(p.summary)}, ${sqlEscape(p.description)}, ${sqlEscape(p.location)}, ${sqlEscape(p.district)}, ${sqlEscape(p.clientType)}, ${sqlEscape(p.serviceType)}, ${sqlEscape(p.completedDate)}, ${p.isBookmarked ? 1 : 0}, ${p.featuredOrder ?? 99}, 'published', ${sqlEscape(p.createdAt.replace('T', ' ').replace('Z', ''))}, ${sqlEscape(p.updatedAt.replace('T', ' ').replace('Z', ''))})\n`;
  sql += `ON DUPLICATE KEY UPDATE title = VALUES(title), summary = VALUES(summary), description = VALUES(description);\n`;
  sql += `SET @pid = (SELECT id FROM projects WHERE slug = ${sqlEscape(p.slug)} LIMIT 1);\n`;
  sql += `DELETE FROM project_images WHERE project_id = @pid;\n`;

  p.images.forEach((im, idx) => {
    sql += `INSERT INTO project_images (project_id, file_path, thumb_path, caption, size_kb, sort_order) VALUES (@pid, ${sqlEscape(im.url)}, ${sqlEscape(im.thumbUrl || im.url)}, ${sqlEscape(im.caption || p.title)}, ${Number(im.sizeKb || 90)}, ${idx});\n`;
  });

  sql += `UPDATE projects SET cover_image_id = (SELECT id FROM project_images WHERE project_id = @pid ORDER BY sort_order ASC LIMIT 1) WHERE id = @pid;\n\n`;
}

const seedOutPath = path.join(ROOT, 'backend/database/seed-projects.sql');
fs.writeFileSync(seedOutPath, sql, 'utf8');
console.log(`Generated ${seedOutPath} (${projects.length} projects)`);

// 2. Build React app in PRODUCTION MySQL mode (VITE_STORAGE_MODE=api)
console.log('\nBuilding React frontend for srhostbd.com (VITE_STORAGE_MODE=api)...');
execSync('npm run build', {
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_STORAGE_MODE: 'api',
    VITE_API_BASE_URL: '/api',
    VITE_SITE_URL: 'https://roadsafetysolutionbd.com',
  },
});

// 3. Assemble clean deploy-cpanel/ folder ready to upload straight into public_html/
fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

fs.cpSync(path.join(ROOT, 'dist'), OUT_DIR, { recursive: true });
fs.cpSync(path.join(ROOT, 'backend/api'), path.join(OUT_DIR, 'api'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'backend/sitemap.php'), path.join(OUT_DIR, 'sitemap.php'));
fs.copyFileSync(path.join(ROOT, 'backend/seo-shell.php'), path.join(OUT_DIR, 'seo-shell.php'));
fs.copyFileSync(path.join(ROOT, 'backend/create-admin.php'), path.join(OUT_DIR, 'create-admin.php'));

fs.mkdirSync(path.join(OUT_DIR, 'uploads/projects'), { recursive: true });
fs.mkdirSync(path.join(OUT_DIR, 'uploads/equipments'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'backend/uploads/.htaccess'), path.join(OUT_DIR, 'uploads/.htaccess'));
fs.writeFileSync(path.join(OUT_DIR, 'uploads/projects/.gitkeep'), '');
fs.writeFileSync(path.join(OUT_DIR, 'uploads/equipments/.gitkeep'), '');

// Also remove config.local.php if it ever existed in dev
const localCfg = path.join(OUT_DIR, 'api/config.local.php');
if (fs.existsSync(localCfg)) fs.unlinkSync(localCfg);

console.log('\nSUCCESS! Upload-ready folder created at: deploy-cpanel/');
console.log('SQL files to import in phpMyAdmin:');
console.log('  1) backend/database/schema.sql');
console.log('  2) backend/database/seed-projects.sql');
console.log('Config file to place ONE FOLDER ABOVE public_html/:');
console.log('  backend/rss-config.sample.php  ->  /home/<cpaneluser>/rss-config.php');
