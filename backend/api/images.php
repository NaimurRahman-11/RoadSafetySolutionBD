<?php
/**
 * Server-Side Image Compression & Upload Endpoint (Layer 2 of 2)
 * - Validates true MIME type with finfo (never trusts file extensions)
 * - Re-encodes & resizes using PHP GD -> WebP (strips EXIF metadata!)
 *   - Full image: max 1400px wide, WebP quality 78
 *   - Thumbnail:  max 560px wide,  WebP quality 72
 * - Saves randomized safe filenames in /uploads/projects/
 */
declare(strict_types=1);
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$uploadDir = dirname(__DIR__) . '/uploads/projects';

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

function loadGdImage(string $tmpPath, string $mime): ?GdImage {
    return match ($mime) {
        'image/jpeg', 'image/jpg' => @imagecreatefromjpeg($tmpPath) ?: null,
        'image/png' => @imagecreatefrompng($tmpPath) ?: null,
        'image/webp' => function_exists('imagecreatefromwebp') ? (@imagecreatefromwebp($tmpPath) ?: null) : null,
        default => null,
    };
}

function saveResizedWebp(GdImage $src, int $maxSide, int $quality, string $destPath): array {
    $origW = imagesx($src);
    $origH = imagesy($src);
    $scale = min(1.0, $maxSide / max($origW, $origH, 1));
    $newW = max(1, (int)round($origW * $scale));
    $newH = max(1, (int)round($origH * $scale));

    $canvas = imagecreatetruecolor($newW, $newH);
    imagealphablending($canvas, false);
    imagesavealpha($canvas, true);
    $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
    imagefilledrectangle($canvas, 0, 0, $newW, $newH, $transparent);

    imagecopyresampled($canvas, $src, 0, 0, 0, 0, $newW, $newH, $origW, $origH);

    if (function_exists('imagewebp')) {
        imagewebp($canvas, $destPath, $quality);
    } else {
        // Fallback if GD lacks WebP build
        $destPath = preg_replace('/\.webp$/i', '.jpg', $destPath) ?? $destPath;
        imagejpeg($canvas, $destPath, $quality);
    }

    imagedestroy($canvas);
    clearstatcache(true, $destPath);
    $sizeKb = max(1, (int)round((filesize($destPath) ?: 1024) / 1024));
    return ['width' => $newW, 'height' => $newH, 'sizeKb' => $sizeKb, 'path' => $destPath];
}

if ($method === 'POST') {
    requireAdmin(true);
    $pdo = getDb();

    $projectId = (int)($_POST['project_id'] ?? 0);
    if ($projectId <= 0) {
        jsonError('Invalid project_id.', 400);
    }

    $exists = $pdo->prepare('SELECT id FROM projects WHERE id = ? LIMIT 1');
    $exists->execute([$projectId]);
    if (!$exists->fetchColumn()) {
        jsonError('Project not found.', 404);
    }

    $sortStmt = $pdo->prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 FROM project_images WHERE project_id = ?');
    $sortStmt->execute([$projectId]);
    $nextSort = (int)$sortStmt->fetchColumn();

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    $uploaded = [];

    foreach ($_FILES as $fieldKey => $file) {
        if (!str_starts_with((string)$fieldKey, 'full_')) continue;
        $idx = substr((string)$fieldKey, 5);
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) continue;
        if (($file['size'] ?? 0) > 10 * 1024 * 1024) {
            jsonError('Image exceeds 10 MB upload limit.', 400);
        }

        $tmp = (string)$file['tmp_name'];
        $mime = (string)$finfo->file($tmp);
        if (!in_array($mime, $allowed, true)) {
            jsonError('Unsupported image type. Allowed: JPG, PNG, WebP.', 400);
        }

        $gd = loadGdImage($tmp, $mime);
        if (!$gd) {
            jsonError('Could not process uploaded image file.', 400);
        }

        // Handle JPEG EXIF orientation automatically when available
        if (($mime === 'image/jpeg' || $mime === 'image/jpg') && function_exists('exif_read_data')) {
            $exif = @exif_read_data($tmp);
            $orientation = (int)($exif['Orientation'] ?? 1);
            if ($orientation === 3) $gd = imagerotate($gd, 180, 0) ?: $gd;
            if ($orientation === 6) $gd = imagerotate($gd, -90, 0) ?: $gd;
            if ($orientation === 8) $gd = imagerotate($gd, 90, 0) ?: $gd;
        }

        $hash = bin2hex(random_bytes(8));
        $fullFile = "proj_{$projectId}_{$hash}.webp";
        $thumbFile = "proj_{$projectId}_{$hash}-thumb.webp";

        $fullInfo = saveResizedWebp($gd, 1400, 78, "{$uploadDir}/{$fullFile}");
        $thumbInfo = saveResizedWebp($gd, 560, 72, "{$uploadDir}/{$thumbFile}");
        imagedestroy($gd);

        $publicFull = '/uploads/projects/' . basename($fullInfo['path']);
        $publicThumb = '/uploads/projects/' . basename($thumbInfo['path']);
        $caption = trim((string)($_POST["caption_{$idx}"] ?? ''));

        $ins = $pdo->prepare(
            'INSERT INTO project_images (project_id, file_path, thumb_path, caption, width, height, size_kb, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $ins->execute([
            $projectId,
            $publicFull,
            $publicThumb,
            $caption !== '' ? $caption : null,
            $fullInfo['width'],
            $fullInfo['height'],
            $fullInfo['sizeKb'],
            $nextSort++,
        ]);

        $newImgId = (int)$pdo->lastInsertId();
        $uploaded[] = [
            'id' => (string)$newImgId,
            'url' => $publicFull,
            'thumbUrl' => $publicThumb,
            'caption' => $caption,
            'width' => $fullInfo['width'],
            'height' => $fullInfo['height'],
            'sizeKb' => $fullInfo['sizeKb'],
        ];
    }

    // Set cover image if project has none yet
    if (!empty($uploaded)) {
        $pdo->prepare('UPDATE projects SET cover_image_id = COALESCE(cover_image_id, ?) WHERE id = ?')
            ->execute([(int)$uploaded[0]['id'], $projectId]);
    }

    jsonResponse(['uploaded' => $uploaded], 201);
}

if ($method === 'DELETE') {
    requireAdmin(true);
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) jsonError('Invalid image id.', 400);

    $pdo = getDb();
    $stmt = $pdo->prepare('SELECT file_path, thumb_path FROM project_images WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $row = $stmt->fetch();

    if ($row) {
        $root = dirname(__DIR__);
        foreach ([$row['file_path'], $row['thumb_path']] as $rel) {
            if (str_starts_with((string)$rel, '/uploads/projects/')) {
                $full = $root . $rel;
                if (is_file($full)) @unlink($full);
            }
        }
        $pdo->prepare('DELETE FROM project_images WHERE id = ?')->execute([$id]);
    }

    jsonResponse(['ok' => true]);
}

jsonError('Method not allowed.', 405);
