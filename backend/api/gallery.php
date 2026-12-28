<?php
declare(strict_types=1);
require_once __DIR__ . '/db.php';

$pdo = getDb();
$where = ["p.status = 'published'"];
$params = [];

if (!empty($_GET['featured'])) {
    $where[] = 'p.is_bookmarked = 1';
}
if (!empty($_GET['client'])) {
    $where[] = 'p.client_type = ?';
    $params[] = (string)$_GET['client'];
}

$sql = 'SELECT pi.id, pi.project_id, pi.file_path, pi.thumb_path, pi.caption,
               p.slug, p.title, p.district, p.client_type, p.service_type, p.is_bookmarked, p.completed_date
        FROM project_images pi
        INNER JOIN projects p ON p.id = pi.project_id
        WHERE ' . implode(' AND ', $where) . '
        ORDER BY p.is_bookmarked DESC, p.featured_order ASC, p.created_at DESC, pi.sort_order ASC';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);

$items = [];
foreach ($stmt->fetchAll() as $r) {
    $items[] = [
        'id' => (string)$r['id'],
        'projectId' => (string)$r['project_id'],
        'projectSlug' => (string)$r['slug'],
        'projectTitle' => (string)$r['title'],
        'district' => (string)$r['district'],
        'clientType' => (string)$r['client_type'],
        'serviceType' => (string)$r['service_type'],
        'isBookmarked' => (bool)$r['is_bookmarked'],
        'url' => (string)$r['file_path'],
        'thumbUrl' => (string)($r['thumb_path'] ?: $r['file_path']),
        'caption' => (string)($r['caption'] ?: $r['title']),
        'completedDate' => (string)($r['completed_date'] ?? ''),
    ];
}

jsonResponse($items);
