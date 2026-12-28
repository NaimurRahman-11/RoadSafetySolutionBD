<?php
/**
 * Server-Side Image Compression & Upload Endpoint (Layer 2 of 2)
 * - Gracefully handles servers even if fileinfo / exif / webp GD are disabled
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
    @mkdir($uploadDir, 0755, true);
}

function detectMime(string $tmpPath): string {
    if (class_exists('finfo')) {
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = (string)$finfo->file($tmpPath);
        if ($mime !== '') return $mime;
    }
    if (function_exists('getimagesize')) {
        $info = @getimagesize($tmpPath);
        if (is_array($info) && !empty($info['mime'])) {
            return (string)$info['mime'];
        }
    }
    return '';
}

function loadGdImage(string $tmpPath, string $mime): mixed {
    return match ($mime) {
        'image/jpeg', 'image/jpg' => function_exists('imagecreatefromjpeg') ? (@imagecreatefromjpeg($tmpPath) ?: null) : null,
        'image/png' => function_exists('imagecreatefrompng') ? (@imagecreatefrompng($tmpPath) ?: null) : null,
        'image/webp' => function_exists('imagecreatefromwebp') ? (@imagecreatefromwebp($tmpPath) ?: null) : null,
        default => null,
    };
}

function saveResizedImage(mixed $src, int $maxSide, int $quality, string $destBase): array {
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
        $destPath = $destBase . '.webp';
        imagewebp($canvas, $destPath, $quality);
    } else {
        $destPath = $destBase . '.jpg';
        imagejpeg($canvas, $destPath, $quality);
    }

    imagedestroy($canvas);
    clearstatcache(true, $destPath);
    $sizeKb = max(1, (int)round((filesize($destPath) ?: 1024) / 1024));
    return ['width' => $newW, 'height' => $newH, 'sizeKb' => $sizeKb, 'path' => $destPath];
}

if ($method === 'POST') {
    requireAdmin(true);
    try {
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

        if (!is_writable($uploadDir)) {
            jsonError('Uploads folder is not writable. Set /uploads/projects permissions to 755.', 500);
        }

        $sortStmt = $pdo->prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 FROM project_images WHERE project_id = ?');
        $sortStmt->execute([$projectId]);
        $nextSort = (int)$sortStmt->fetchColumn();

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
            $mime = detectMime($tmp);
            if (!in_array($mime, $allowed, true)) {
                jsonError('Unsupported image type. Allowed: JPG, PNG, WebP.', 400);
            }

            $hash = bin2hex(random_bytes(8));
            $gd = function_exists('imagecreatetruecolor') ? loadGdImage($tmp, $mime) : null;

            if ($gd) {
                if (($mime === 'image/jpeg' || $mime === 'image/jpg') && function_exists('exif_read_data')) {
                    $exif = @exif_read_data($tmp);
                    $orientation = (int)($exif['Orientation'] ?? 1);
                    if ($orientation === 3) $gd = imagerotate($gd, 180, 0) ?: $gd;
                    if ($orientation === 6) $gd = imagerotate($gd, -90, 0) ?: $gd;
                    if ($orientation === 8) $gd = imagerotate($gd, 90, 0) ?: $gd;
                }
                $fullInfo = saveResizedImage($gd, 1400, 78, "{$uploadDir}/proj_{$projectId}_{$hash}");
                $thumbInfo = saveResizedImage($gd, 560, 72, "{$uploadDir}/proj_{$projectId}_{$hash}-thumb");
                imagedestroy($gd);
                $publicFull = '/uploads/projects/' . basename($fullInfo['path']);
                $publicThumb = '/uploads/projects/' . basename($thumbInfo['path']);
                $w = $fullInfo['width'];
                $h = $fullInfo['height'];
                $sizeKb = $fullInfo['sizeKb'];
            } else {
                // Fallback: save browser-compressed WebP directly if server lacks GD WebP
                $ext = $mime === 'image/png' ? 'png' : ($mime === 'image/webp' ? 'webp' : 'jpg');
                $fullPath = "{$uploadDir}/proj_{$projectId}_{$hash}.{$ext}";
                move_uploaded_file($tmp, $fullPath);
                $thumbPath = $fullPath;
                if (isset($_FILES["thumb_{$idx}"]) && ($_FILES["thumb_{$idx}"]['error'] ?? 1) === UPLOAD_ERR_OK) {
                    $candidate = "{$uploadDir}/proj_{$projectId}_{$hash}-thumb.{$ext}";
                    if (move_uploaded_file((string)$_FILES["thumb_{$idx}"]['tmp_name'], $candidate)) {
                        $thumbPath = $candidate;
                    }
                }
                $publicFull = '/uploads/projects/' . basename($fullPath);
                $publicThumb = '/uploads/projects/' . basename($thumbPath);
                $w = (int)($_POST["width_{$idx}"] ?? 0) ?: null;
                $h = (int)($_POST["height_{$idx}"] ?? 0) ?: null;
                $sizeKb = max(1, (int)round((filesize($fullPath) ?: 1024) / 1024));
            }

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
                $w,
                $h,
                $sizeKb,
                $nextSort++,
            ]);

            $newImgId = (int)$pdo->lastInsertId();
            $uploaded[] = [
                'id' => (string)$newImgId,
                'url' => $publicFull,
                'thumbUrl' => $publicThumb,
                'caption' => $caption,
                'width' => $w,
                'height' => $h,
                'sizeKb' => $sizeKb,
            ];
        }

        if (!empty($uploaded)) {
            $pdo->prepare('UPDATE projects SET cover_image_id = COALESCE(cover_image_id, ?) WHERE id = ?')
                ->execute([(int)$uploaded[0]['id'], $projectId]);
        }

        jsonResponse(['uploaded' => $uploaded], 201);
    } catch (Throwable $e) {
        jsonError('Image upload error: ' . $e->getMessage(), 500);
    }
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
