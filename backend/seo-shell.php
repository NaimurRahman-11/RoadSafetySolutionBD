<?php
/**
 * SEO Meta & OpenGraph Injector for React SPA Project Pages (Stage 2: srhostbd.com)
 * Ensures Googlebot, WhatsApp, and Facebook see real title, description, photo,
 * canonical URL, and JSON-LD for /projects/{slug} before React hydrates.
 */
declare(strict_types=1);

$indexPath = __DIR__ . '/index.html';
if (!file_exists($indexPath)) {
    http_response_code(404);
    exit('index.html not found');
}

$html = file_get_contents($indexPath);
$slug = isset($_GET['slug']) ? preg_replace('/[^a-z0-9-]/', '', strtolower((string)$_GET['slug'])) : '';
$siteUrl = 'https://roadsafetysolutionbd.com';
$configFile = dirname(__DIR__) . '/rss-config.php';

if ($slug !== '' && file_exists($configFile)) {
    try {
        $cfg = require $configFile;
        $pdo = new PDO(
            "mysql:host={$cfg['db_host']};dbname={$cfg['db_name']};charset=utf8mb4",
            $cfg['db_user'],
            $cfg['db_pass'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        $stmt = $pdo->prepare("SELECT id, title, summary, description, district, client_type, completed_date FROM projects WHERE slug = ? AND status = 'published' LIMIT 1");
        $stmt->execute([$slug]);
        $project = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($project) {
            $imgStmt = $pdo->prepare("SELECT file_path FROM project_images WHERE project_id = ? ORDER BY sort_order ASC LIMIT 1");
            $imgStmt->execute([$project['id']]);
            $imgPath = $imgStmt->fetchColumn() ?: '/assets/hero-marking.webp';

            $pageTitle = htmlspecialchars($project['title'] . ' | Thermoplastic Road Marking — Road Marking BD', ENT_QUOTES, 'UTF-8');
            $rawDesc = trim((string)($project['summary'] ?: $project['description']));
            $desc = htmlspecialchars(mb_substr($rawDesc, 0, 158), ENT_QUOTES, 'UTF-8');
            $canonical = $siteUrl . '/projects/' . $slug;
            $ogImage = str_starts_with((string)$imgPath, 'http') ? (string)$imgPath : $siteUrl . $imgPath;

            $html = preg_replace('/<title>.*?<\/title>/is', '<title>' . $pageTitle . '</title>', $html);
            $html = preg_replace('/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i', '<meta name="description" content="' . $desc . '" />', $html);
            $html = preg_replace('/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i', '<meta property="og:title" content="' . $pageTitle . '" />', $html);
            $html = preg_replace('/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i', '<meta property="og:description" content="' . $desc . '" />', $html);
            $html = preg_replace('/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i', '<meta property="og:url" content="' . htmlspecialchars($canonical, ENT_QUOTES, 'UTF-8') . '" />', $html);
            $html = preg_replace('/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i', '<meta property="og:image" content="' . htmlspecialchars($ogImage, ENT_QUOTES, 'UTF-8') . '" />', $html);
            $html = preg_replace('/<link\s+rel="canonical"\s+href="[^"]*"[^>]*>/i', '<link rel="canonical" href="' . htmlspecialchars($canonical, ENT_QUOTES, 'UTF-8') . '" />', $html);

            $breadcrumbSchema = json_encode([
                '@context' => 'https://schema.org',
                '@type' => 'BreadcrumbList',
                'itemListElement' => [
                    ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $siteUrl . '/'],
                    ['@type' => 'ListItem', 'position' => 2, 'name' => 'Projects', 'item' => $siteUrl . '/projects'],
                    ['@type' => 'ListItem', 'position' => 3, 'name' => $project['title'], 'item' => $canonical],
                ],
            ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

            $html = str_replace('</head>', '<script type="application/ld+json">' . $breadcrumbSchema . '</script></head>', $html);
        }
    } catch (Throwable $e) {
        // Fall back gracefully to base index.html
    }
}

header('Content-Type: text/html; charset=utf-8');
echo $html;
