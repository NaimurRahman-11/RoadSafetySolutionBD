<?php
declare(strict_types=1);
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? '');
$pdo = getDb();

function formatProject(array $row, array $images): array {
    return [
        'id' => (string)$row['id'],
        'title' => (string)$row['title'],
        'titleBn' => $row['title_bn'] ?: null,
        'slug' => (string)$row['slug'],
        'summary' => (string)($row['summary'] ?? ''),
        'description' => (string)$row['description'],
        'location' => (string)$row['location'],
        'district' => (string)$row['district'],
        'clientType' => (string)$row['client_type'],
        'serviceType' => (string)$row['service_type'],
        'completedDate' => (string)($row['completed_date'] ?? substr((string)$row['created_at'], 0, 10)),
        'isBookmarked' => (bool)$row['is_bookmarked'],
        'featuredOrder' => (int)$row['featured_order'],
        'status' => (string)$row['status'],
        'coverImageId' => $row['cover_image_id'] ? (string)$row['cover_image_id'] : ($images[0]['id'] ?? null),
        'images' => $images,
        'createdAt' => (string)$row['created_at'],
        'updatedAt' => (string)$row['updated_at'],
    ];
}

function fetchImagesForProjects(PDO $pdo, array $projectIds): array {
    if (empty($projectIds)) return [];
    $placeholders = implode(',', array_fill(0, count($projectIds), '?'));
    $stmt = $pdo->prepare(
        "SELECT * FROM project_images WHERE project_id IN ($placeholders) ORDER BY sort_order ASC, id ASC"
    );
    $stmt->execute($projectIds);
    $grouped = [];
    foreach ($stmt->fetchAll() as $im) {
        $pid = (int)$im['project_id'];
        $grouped[$pid][] = [
            'id' => (string)$im['id'],
            'url' => (string)$im['file_path'],
            'thumbUrl' => (string)($im['thumb_path'] ?: $im['file_path']),
            'caption' => (string)($im['caption'] ?? ''),
            'width' => $im['width'] ? (int)$im['width'] : null,
            'height' => $im['height'] ? (int)$im['height'] : null,
            'sizeKb' => $im['size_kb'] ? (int)$im['size_kb'] : null,
            'sortOrder' => (int)$im['sort_order'],
        ];
    }
    return $grouped;
}

function unlinkProjectFile(string $relPath): void {
    if (!str_starts_with($relPath, '/uploads/projects/')) return;
    $full = dirname(__DIR__) . $relPath;
    if (is_file($full)) @unlink($full);
}

// --- GET: stats, single slug/id, or filtered list ---
if ($method === 'GET') {
    if ($action === 'stats') {
        requireAdmin(false);
        $total = (int)$pdo->query('SELECT COUNT(*) FROM projects')->fetchColumn();
        $pub = (int)$pdo->query("SELECT COUNT(*) FROM projects WHERE status = 'published'")->fetchColumn();
        $draft = $total - $pub;
        $bm = (int)$pdo->query('SELECT COUNT(*) FROM projects WHERE is_bookmarked = 1')->fetchColumn();
        $imgs = (int)$pdo->query('SELECT COUNT(*) FROM project_images')->fetchColumn();
        $kb = (int)$pdo->query('SELECT COALESCE(SUM(size_kb), 0) FROM project_images')->fetchColumn();
        $unread = (int)$pdo->query("SELECT COUNT(*) FROM inquiries WHERE status = 'new'")->fetchColumn();
        $inqTotal = (int)$pdo->query('SELECT COUNT(*) FROM inquiries')->fetchColumn();
        jsonResponse([
            'totalProjects' => $total,
            'publishedProjects' => $pub,
            'draftProjects' => $draft,
            'bookmarkedProjects' => $bm,
            'totalImages' => $imgs,
            'estimatedStorageMb' => round($kb / 1024, 2),
            'unreadInquiries' => $unread,
            'totalInquiries' => $inqTotal,
        ]);
    }

    if (!empty($_GET['slug'])) {
        $stmt = $pdo->prepare('SELECT * FROM projects WHERE slug = ? LIMIT 1');
        $stmt->execute([(string)$_GET['slug']]);
        $row = $stmt->fetch();
        if (!$row) jsonError('Project not found.', 404);
        $imgs = fetchImagesForProjects($pdo, [(int)$row['id']]);
        jsonResponse(formatProject($row, $imgs[(int)$row['id']] ?? []));
    }

    if (!empty($_GET['id'])) {
        $stmt = $pdo->prepare('SELECT * FROM projects WHERE id = ? LIMIT 1');
        $stmt->execute([(int)$_GET['id']]);
        $row = $stmt->fetch();
        if (!$row) jsonError('Project not found.', 404);
        $imgs = fetchImagesForProjects($pdo, [(int)$row['id']]);
        jsonResponse(formatProject($row, $imgs[(int)$row['id']] ?? []));
    }

    $where = [];
    $params = [];
    $includeDrafts = !empty($_GET['include_drafts']);
    if ($includeDrafts) {
        requireAdmin(false);
    } else {
        $where[] = "status = 'published'";
    }

    if (!empty($_GET['bookmarked'])) {
        $where[] = 'is_bookmarked = 1';
    }
    if (!empty($_GET['district'])) {
        $where[] = 'district = ?';
        $params[] = (string)$_GET['district'];
    }
    if (!empty($_GET['client'])) {
        $where[] = 'client_type = ?';
        $params[] = (string)$_GET['client'];
    }
    if (!empty($_GET['service'])) {
        $where[] = 'service_type = ?';
        $params[] = (string)$_GET['service'];
    }
    if (!empty($_GET['search'])) {
        $q = '%' . trim((string)$_GET['search']) . '%';
        $where[] = '(title LIKE ? OR location LIKE ? OR district LIKE ? OR description LIKE ?)';
        array_push($params, $q, $q, $q, $q);
    }

    $sql = 'SELECT * FROM projects';
    if (!empty($where)) $sql .= ' WHERE ' . implode(' AND ', $where);
    $sql .= !empty($_GET['bookmarked'])
        ? ' ORDER BY featured_order ASC, completed_date DESC, created_at DESC'
        : ' ORDER BY is_bookmarked DESC, featured_order ASC, completed_date DESC, created_at DESC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();
    $ids = array_map(fn($r) => (int)$r['id'], $rows);
    $imgs = fetchImagesForProjects($pdo, $ids);

    $out = array_map(fn($r) => formatProject($r, $imgs[(int)$r['id']] ?? []), $rows);
    jsonResponse($out);
}

// --- POST: create project ---
if ($method === 'POST') {
    requireAdmin(true);
    try {
        $b = readJsonBody();
        $title = trim((string)($b['title'] ?? ''));
        $desc = trim((string)($b['description'] ?? ''));
        $location = trim((string)($b['location'] ?? ''));
        if ($title === '' || $desc === '' || $location === '') {
            jsonError('Title, location, and description are required.', 400);
        }

        $slug = slugify($title);
        $chk = $pdo->prepare('SELECT COUNT(*) FROM projects WHERE slug = ?');
        $chk->execute([$slug]);
        if ((int)$chk->fetchColumn() > 0) {
            $slug .= '-' . substr((string)time(), -4);
        }

        $isBookmarked = !empty($b['isBookmarked']) ? 1 : 0;
        $summary = trim((string)($b['summary'] ?? ''));
        if ($summary === '') {
            $summary = safeSubstr($desc, 0, 162) . (safeStrlen($desc) > 162 ? '...' : '');
        }

        $stmt = $pdo->prepare(
            'INSERT INTO projects (title, title_bn, slug, summary, description, location, district, client_type, service_type, completed_date, is_bookmarked, featured_order, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $title,
            trim((string)($b['titleBn'] ?? '')) ?: null,
            $slug,
            $summary,
            $desc,
            $location,
            (string)($b['district'] ?? 'Naogaon'),
            (string)($b['clientType'] ?? 'LGED'),
            (string)($b['serviceType'] ?? 'Thermoplastic Road Marking'),
            (string)($b['completedDate'] ?? date('Y-m-d')),
            $isBookmarked,
            $isBookmarked ? 1 : 99,
            (($b['status'] ?? 'published') === 'draft') ? 'draft' : 'published',
        ]);

        $newId = (int)$pdo->lastInsertId();
        $row = $pdo->query("SELECT * FROM projects WHERE id = {$newId}")->fetch();
        jsonResponse(formatProject($row, []), 201);
    } catch (Throwable $e) {
        jsonError('Server error creating project: ' . $e->getMessage(), 500);
    }
}

// --- PUT: update project & image order/removals ---
if ($method === 'PUT') {
    requireAdmin(true);
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) jsonError('Invalid project id.', 400);

    $stmt = $pdo->prepare('SELECT * FROM projects WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $current = $stmt->fetch();
    if (!$current) jsonError('Project not found.', 404);

    $b = readJsonBody();
    $title = array_key_exists('title', $b) ? trim((string)$b['title']) : (string)$current['title'];
    $desc = array_key_exists('description', $b) ? trim((string)$b['description']) : (string)$current['description'];
    $summary = array_key_exists('summary', $b)
        ? trim((string)$b['summary'])
        : (safeSubstr($desc, 0, 162) . (safeStrlen($desc) > 162 ? '...' : ''));

    $upd = $pdo->prepare(
        'UPDATE projects SET title=?, title_bn=?, summary=?, description=?, location=?, district=?, client_type=?, service_type=?, completed_date=?, is_bookmarked=?, status=? WHERE id=?'
    );
    $upd->execute([
        $title,
        array_key_exists('titleBn', $b) ? (trim((string)$b['titleBn']) ?: null) : $current['title_bn'],
        $summary,
        $desc,
        (string)($b['location'] ?? $current['location']),
        (string)($b['district'] ?? $current['district']),
        (string)($b['clientType'] ?? $current['client_type']),
        (string)($b['serviceType'] ?? $current['service_type']),
        (string)($b['completedDate'] ?? $current['completed_date']),
        array_key_exists('isBookmarked', $b) ? (!empty($b['isBookmarked']) ? 1 : 0) : (int)$current['is_bookmarked'],
        (string)($b['status'] ?? $current['status']),
        $id,
    ]);

    // Sync retained/reordered existing images if provided
    if (isset($b['keepImages']) && is_array($b['keepImages'])) {
        $keepIds = [];
        foreach ($b['keepImages'] as $pos => $im) {
            $imgId = (int)($im['id'] ?? 0);
            if ($imgId > 0) {
                $keepIds[] = $imgId;
                $pdo->prepare('UPDATE project_images SET sort_order = ?, caption = ? WHERE id = ? AND project_id = ?')
                    ->execute([$pos, trim((string)($im['caption'] ?? '')) ?: null, $imgId, $id]);
            }
        }
        $existing = $pdo->prepare('SELECT id, file_path, thumb_path FROM project_images WHERE project_id = ?');
        $existing->execute([$id]);
        foreach ($existing->fetchAll() as $old) {
            if (!in_array((int)$old['id'], $keepIds, true)) {
                unlinkProjectFile((string)$old['file_path']);
                unlinkProjectFile((string)$old['thumb_path']);
                $pdo->prepare('DELETE FROM project_images WHERE id = ?')->execute([(int)$old['id']]);
            }
        }
    }

    if (!empty($b['coverImageId'])) {
        $pdo->prepare('UPDATE projects SET cover_image_id = ? WHERE id = ?')
            ->execute([(int)$b['coverImageId'], $id]);
    }

    $row = $pdo->query("SELECT * FROM projects WHERE id = {$id}")->fetch();
    $imgs = fetchImagesForProjects($pdo, [$id]);
    jsonResponse(formatProject($row, $imgs[$id] ?? []));
}

// --- PATCH: bookmark toggle or reorder featured ---
if ($method === 'PATCH') {
    requireAdmin(true);

    if ($action === 'bookmark') {
        $id = (int)($_GET['id'] ?? 0);
        if ($id <= 0) jsonError('Invalid id.', 400);
        $curStmt = $pdo->prepare('SELECT is_bookmarked FROM projects WHERE id = ? LIMIT 1');
        $curStmt->execute([$id]);
        $cur = $curStmt->fetchColumn();
        if ($cur === false) jsonError('Project not found.', 404);
        $nextBookmarked = ((int)$cur === 1) ? 0 : 1;
        $nextOrder = $nextBookmarked === 1 ? 1 : 99;
        $pdo->prepare('UPDATE projects SET is_bookmarked = ?, featured_order = ? WHERE id = ?')
            ->execute([$nextBookmarked, $nextOrder, $id]);
        $row = $pdo->query("SELECT * FROM projects WHERE id = {$id}")->fetch();
        $imgs = fetchImagesForProjects($pdo, [$id]);
        jsonResponse(formatProject($row, $imgs[$id] ?? []));
    }

    if ($action === 'reorder') {
        $b = readJsonBody();
        $orderedIds = $b['orderedIds'] ?? [];
        if (!is_array($orderedIds)) jsonError('orderedIds array required.', 400);
        $upd = $pdo->prepare('UPDATE projects SET is_bookmarked = 1, featured_order = ? WHERE id = ?');
        foreach (array_values($orderedIds) as $idx => $pid) {
            $upd->execute([$idx + 1, (int)$pid]);
        }
        jsonResponse(['ok' => true]);
    }

    jsonError('Unknown PATCH action.', 400);
}

// --- DELETE: delete project + unlink files ---
if ($method === 'DELETE') {
    requireAdmin(true);
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) jsonError('Invalid project id.', 400);

    $imgs = $pdo->prepare('SELECT file_path, thumb_path FROM project_images WHERE project_id = ?');
    $imgs->execute([$id]);
    foreach ($imgs->fetchAll() as $im) {
        unlinkProjectFile((string)$im['file_path']);
        unlinkProjectFile((string)$im['thumb_path']);
    }

    $pdo->prepare('DELETE FROM projects WHERE id = ?')->execute([$id]);
    jsonResponse(['ok' => true]);
}

jsonError('Method not allowed.', 405);
