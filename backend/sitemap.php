<?php
/**
 * Dynamic XML Sitemap Generator (Stage 2: srhostbd.com + MySQL)
 * Automatically includes every published project + its compressed images!
 */
declare(strict_types=1);
header('Content-Type: application/xml; charset=utf-8');

$configFile = dirname(__DIR__) . '/rss-config.php';
$host = $_SERVER['HTTP_HOST'] ?? 'roadsafetysolutionbd.com';
// Sanitize host and allow only our own domain (www or non-www)
$allowedHosts = ['roadsafetysolutionbd.com', 'www.roadsafetysolutionbd.com'];
if (!in_array(strtolower($host), $allowedHosts, true)) {
    $host = 'roadsafetysolutionbd.com';
}
$siteUrl = 'https://' . strtolower($host);
$staticRoutes = ['/', '/projects', '/gallery', '/equipments', '/about', '/clients', '/contact'];

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n";

foreach ($staticRoutes as $route) {
    echo "  <url>\n";
    echo "    <loc>" . htmlspecialchars($siteUrl . $route, ENT_XML1) . "</loc>\n";
    echo "    <changefreq>" . ($route === '/' || $route === '/projects' ? 'weekly' : 'monthly') . "</changefreq>\n";
    echo "    <priority>" . ($route === '/' ? '1.0' : '0.8') . "</priority>\n";
    echo "  </url>\n";
}

if (file_exists($configFile)) {
    try {
        $cfg = require $configFile;
        $pdo = new PDO(
            "mysql:host={$cfg['db_host']};dbname={$cfg['db_name']};charset=utf8mb4",
            $cfg['db_user'],
            $cfg['db_pass'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        $stmt = $pdo->query("SELECT id, slug, updated_at FROM projects WHERE status = 'published' ORDER BY updated_at DESC");
        $imgStmt = $pdo->prepare("SELECT file_path FROM project_images WHERE project_id = ? ORDER BY sort_order ASC");

        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            echo "  <url>\n";
            echo "    <loc>" . htmlspecialchars($siteUrl . '/projects/' . $row['slug'], ENT_XML1) . "</loc>\n";
            echo "    <lastmod>" . substr((string)$row['updated_at'], 0, 10) . "</lastmod>\n";
            $imgStmt->execute([$row['id']]);
            foreach ($imgStmt->fetchAll(PDO::FETCH_COLUMN) as $imgPath) {
                echo "    <image:image><image:loc>" . htmlspecialchars($siteUrl . $imgPath, ENT_XML1) . "</image:loc></image:image>\n";
            }
            echo "  </url>\n";
        }
    } catch (Throwable $e) {
        // Keep static routes valid XML even if DB is temporarily unreachable
    }
}

echo '</urlset>' . "\n";
