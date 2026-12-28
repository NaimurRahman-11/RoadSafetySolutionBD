<?php
declare(strict_types=1);
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = getDb();

if ($method === 'GET') {
    $rows = $pdo->query('SELECT setting_key, setting_value FROM site_settings')->fetchAll();
    $out = [];
    foreach ($rows as $r) {
        $k = (string)$r['setting_key'];
        $v = (string)$r['setting_value'];
        if ($k === 'featuredLimit') {
            $out[$k] = max(1, (int)$v);
        } elseif ($k === 'secondaryPhones') {
            $decoded = json_decode($v, true);
            $out[$k] = is_array($decoded) ? $decoded : [];
        } else {
            $out[$k] = $v;
        }
    }
    jsonResponse($out);
}

if ($method === 'PUT') {
    requireAdmin(true);
    $b = readJsonBody();
    $stmt = $pdo->prepare(
        'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
    );
    $allowed = [
        'companyName', 'phone', 'phoneHref', 'secondaryPhones', 'whatsappNumber', 'email',
        'office1', 'office2', 'completedProjectsLabel', 'yearsExperienceLabel',
        'districtsCoveredLabel', 'clientSatisfactionLabel', 'featuredLimit',
    ];
    foreach ($allowed as $key) {
        if (!array_key_exists($key, $b)) continue;
        $val = $key === 'secondaryPhones'
            ? json_encode(array_values(array_filter(array_map('strval', (array)$b[$key]))))
            : (string)$b[$key];
        $stmt->execute([$key, $val]);
    }
    jsonResponse(['ok' => true]);
}

jsonError('Method not allowed.', 405);
