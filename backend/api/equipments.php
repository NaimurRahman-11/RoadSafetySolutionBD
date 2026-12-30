<?php
/**
 * Dynamic Equipments API (Stage 2: srhostbd.com + MySQL)
 * - Auto-creates `equipments` table and seeds the 3 initial machines on first run
 *   (so zero manual phpMyAdmin import is required!)
 * - Compresses uploaded equipment photos to WebP (max 1000px, q78) via PHP GD
 */
declare(strict_types=1);
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? '');
$uploadDir = dirname(__DIR__) . '/uploads/equipments';

if (!is_dir($uploadDir)) {
    @mkdir($uploadDir, 0755, true);
}

$pdo = getDb();

// Auto-create table & seed defaults once if missing
$pdo->exec("
    CREATE TABLE IF NOT EXISTS equipments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      name_bn VARCHAR(240) NULL,
      category VARCHAR(120) NOT NULL,
      category_bn VARCHAR(160) NULL,
      description TEXT NOT NULL,
      description_bn TEXT NULL,
      specs_json TEXT NOT NULL,
      image_path VARCHAR(255) NOT NULL,
      sort_order INT NOT NULL DEFAULT 10,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
");

$count = (int)$pdo->query('SELECT COUNT(*) FROM equipments')->fetchColumn();
if ($count === 0) {
    $seedFlag = (string)($pdo->query("SELECT setting_value FROM site_settings WHERE setting_key = 'equipments_seeded' LIMIT 1")->fetchColumn() ?: '');
    if ($seedFlag !== '1') {
        $defaults = [
            [
                'Single Cylinder Hot-Melt Kettle',
                'সিঙ্গেল সিলিন্ডার হট-মেল্ট কেটল',
                'Pre-Heating & Melting',
                'প্রি-হিটিং ও মেল্টিং',
                'Heavy-duty thermoplastic pre-heater maintaining consistent melting temperature (180°C–210°C) for strong road adhesion and uniform reflective brightness.',
                'সঠিক তাপমাত্রায় (১৮০°C–২১০°C) থার্মোপ্লাস্টিক গলানোর জন্য হেভি-ডিউটি হট-মেল্ট কেটল, যা সড়কে মজবুত সংযোজন নিশ্চিত করে।',
                ['Consistent temperature control', 'High batch output for highways', 'Uniform agitator mixing'],
                '/assets/equip-kettle.webp',
                1,
            ],
            [
                'Thermoplastic Road Marking Machine',
                'থার্মোপ্লাস্টিক রোড মার্কিং মেশিন',
                'Line Application',
                'লাইন মার্কিং অ্যাপ্লিকেশন',
                'Precision hand-push screed applicator with integrated glass-bead dispenser for crisp lane lines, zebra crossings, and directional arrows.',
                'গ্লাস-বিড ডিসপেন্সারযুক্ত নিখুঁত রোড মার্কিং মেশিন, যা পরিচ্ছন্ন লেন লাইন ও জেব্রা ক্রসিং তৈরি করে।',
                ['Adjustable line width shoes', 'Integrated reflective bead spreader', 'Clean sharp-edge finishing'],
                '/assets/equip-machine.webp',
                2,
            ],
            [
                'High-Power Cordless Surface Blower',
                'হাই-পাওয়ার কর্ডলেস ব্লোয়ার',
                'Surface Preparation',
                'সারফেস প্রস্তুতি',
                'Removes dust, loose gravel, and moisture from asphalt before primer and thermoplastic application to guarantee maximum bonding durability.',
                'মার্কিংয়ের আগে রাস্তা থেকে ধুলা ও আলগা কণা পরিষ্কার করে থার্মোপ্লাস্টিকের স্থায়িত্ব বৃদ্ধি করে।',
                ['Cordless field mobility', 'Fast pre-marking dust clearing', 'Improved adhesive bond life'],
                '/assets/equip-blower.webp',
                3,
            ],
        ];
        $ins = $pdo->prepare(
            'INSERT INTO equipments (name, name_bn, category, category_bn, description, description_bn, specs_json, image_path, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        foreach ($defaults as $d) {
            $ins->execute([$d[0], $d[1], $d[2], $d[3], $d[4], $d[5], json_encode($d[6], JSON_UNESCAPED_UNICODE), $d[7], $d[8]]);
        }
        $pdo->exec("INSERT INTO site_settings (setting_key, setting_value) VALUES ('equipments_seeded', '1') ON DUPLICATE KEY UPDATE setting_value = '1'");
    }
}

function formatEquipment(array $r): array {
    $specs = json_decode((string)($r['specs_json'] ?? '[]'), true);
    return [
        'id' => (string)$r['id'],
        'name' => (string)$r['name'],
        'nameBn' => (string)($r['name_bn'] ?: $r['name']),
        'category' => (string)$r['category'],
        'categoryBn' => (string)($r['category_bn'] ?: $r['category']),
        'description' => (string)$r['description'],
        'descriptionBn' => (string)($r['description_bn'] ?: $r['description']),
        'specs' => is_array($specs) ? array_values(array_map('strval', $specs)) : [],
        'image' => (string)$r['image_path'],
        'sortOrder' => (int)$r['sort_order'],
    ];
}

function detectEqMime(string $tmpPath): string {
    if (class_exists('finfo')) {
        $f = new finfo(FILEINFO_MIME_TYPE);
        $m = (string)$f->file($tmpPath);
        if ($m !== '') return $m;
    }
    if (function_exists('getimagesize')) {
        $info = @getimagesize($tmpPath);
        if (is_array($info) && !empty($info['mime'])) return (string)$info['mime'];
    }
    return '';
}

function storeEquipmentImage(array $file, string $uploadDir): string {
    if (($file['size'] ?? 0) > 10 * 1024 * 1024) {
        jsonError('Image exceeds 10 MB upload limit.', 400);
    }
    $tmp = (string)$file['tmp_name'];
    $mime = detectEqMime($tmp);
    $allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!in_array($mime, $allowed, true)) {
        jsonError('Unsupported image type. Allowed: JPG, PNG, WebP.', 400);
    }
    if (!is_writable($uploadDir)) {
        jsonError('Uploads folder is not writable. Set /uploads/equipments permissions to 755.', 500);
    }

    $hash = bin2hex(random_bytes(8));
    $gd = null;
    if (function_exists('imagecreatetruecolor')) {
        $gd = match ($mime) {
            'image/jpeg', 'image/jpg' => function_exists('imagecreatefromjpeg') ? (@imagecreatefromjpeg($tmp) ?: null) : null,
            'image/png' => function_exists('imagecreatefrompng') ? (@imagecreatefrompng($tmp) ?: null) : null,
            'image/webp' => function_exists('imagecreatefromwebp') ? (@imagecreatefromwebp($tmp) ?: null) : null,
            default => null,
        };
    }

    if ($gd) {
        $origW = imagesx($gd);
        $origH = imagesy($gd);
        $scale = min(1.0, 1000 / max($origW, $origH, 1));
        $nw = max(1, (int)round($origW * $scale));
        $nh = max(1, (int)round($origH * $scale));
        $canvas = imagecreatetruecolor($nw, $nh);
        imagealphablending($canvas, false);
        imagesavealpha($canvas, true);
        $tr = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
        imagefilledrectangle($canvas, 0, 0, $nw, $nh, $tr);
        imagecopyresampled($canvas, $gd, 0, 0, 0, 0, $nw, $nh, $origW, $origH);
        imagedestroy($gd);

        if (function_exists('imagewebp')) {
            $name = "eq_{$hash}.webp";
            imagewebp($canvas, "{$uploadDir}/{$name}", 78);
        } else {
            $name = "eq_{$hash}.jpg";
            imagejpeg($canvas, "{$uploadDir}/{$name}", 78);
        }
        imagedestroy($canvas);
        return '/uploads/equipments/' . $name;
    }

    $ext = $mime === 'image/png' ? 'png' : ($mime === 'image/webp' ? 'webp' : 'jpg');
    $name = "eq_{$hash}.{$ext}";
    move_uploaded_file($tmp, "{$uploadDir}/{$name}");
    return '/uploads/equipments/' . $name;
}

function unlinkEquipmentFile(string $rel): void {
    if (!str_starts_with($rel, '/uploads/equipments/')) return;
    $full = dirname(__DIR__) . $rel;
    if (is_file($full)) @unlink($full);
}

// --- GET: public list ---
if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM equipments ORDER BY sort_order ASC, id ASC')->fetchAll();
    jsonResponse(array_map('formatEquipment', $rows));
}

// --- POST: create or update (multipart friendly) ---
if ($method === 'POST') {
    requireAdmin(true);
    try {
        $name = trim((string)($_POST['name'] ?? ''));
        $category = trim((string)($_POST['category'] ?? ''));
        $desc = trim((string)($_POST['description'] ?? ''));
        $specsRaw = (string)($_POST['specs'] ?? '[]');
        $specs = json_decode($specsRaw, true);
        if (!is_array($specs)) $specs = [];
        $specs = array_values(array_filter(array_map('trim', array_map('strval', $specs))));

        if ($name === '' || $category === '' || $desc === '') {
            jsonError('Name, category, and description are required.', 400);
        }

        $nameBn = trim((string)($_POST['nameBn'] ?? '')) ?: null;
        $catBn = trim((string)($_POST['categoryBn'] ?? '')) ?: null;
        $descBn = trim((string)($_POST['descriptionBn'] ?? '')) ?: null;
        $sortOrder = (int)($_POST['sortOrder'] ?? 10);

        if ($action === 'update') {
            $id = (int)($_GET['id'] ?? 0);
            if ($id <= 0) jsonError('Invalid equipment id.', 400);
            $curStmt = $pdo->prepare('SELECT * FROM equipments WHERE id = ? LIMIT 1');
            $curStmt->execute([$id]);
            $cur = $curStmt->fetch();
            if (!$cur) jsonError('Equipment not found.', 404);

            $imagePath = (string)$cur['image_path'];
            if (isset($_FILES['image']) && ($_FILES['image']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
                $newPath = storeEquipmentImage($_FILES['image'], $uploadDir);
                unlinkEquipmentFile($imagePath);
                $imagePath = $newPath;
            }

            $upd = $pdo->prepare(
                'UPDATE equipments SET name=?, name_bn=?, category=?, category_bn=?, description=?, description_bn=?, specs_json=?, image_path=?, sort_order=? WHERE id=?'
            );
            $upd->execute([
                $name,
                $nameBn,
                $category,
                $catBn,
                $desc,
                $descBn,
                json_encode($specs, JSON_UNESCAPED_UNICODE),
                $imagePath,
                $sortOrder,
                $id,
            ]);
            $row = $pdo->query("SELECT * FROM equipments WHERE id = {$id}")->fetch();
            jsonResponse(formatEquipment($row));
        }

        // Create new
        if (!isset($_FILES['image']) || ($_FILES['image']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            jsonError('Please upload an equipment photo.', 400);
        }
        $imagePath = storeEquipmentImage($_FILES['image'], $uploadDir);

        $ins = $pdo->prepare(
            'INSERT INTO equipments (name, name_bn, category, category_bn, description, description_bn, specs_json, image_path, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $ins->execute([
            $name,
            $nameBn,
            $category,
            $catBn,
            $desc,
            $descBn,
            json_encode($specs, JSON_UNESCAPED_UNICODE),
            $imagePath,
            $sortOrder,
        ]);
        $newId = (int)$pdo->lastInsertId();
        $row = $pdo->query("SELECT * FROM equipments WHERE id = {$newId}")->fetch();
        jsonResponse(formatEquipment($row), 201);
    } catch (Throwable $e) {
        jsonError('Equipment error: ' . $e->getMessage(), 500);
    }
}

// --- DELETE ---
if ($method === 'DELETE') {
    requireAdmin(true);
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) jsonError('Invalid equipment id.', 400);

    $stmt = $pdo->prepare('SELECT image_path FROM equipments WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $old = $stmt->fetchColumn();
    if ($old) unlinkEquipmentFile((string)$old);

    $pdo->prepare('DELETE FROM equipments WHERE id = ?')->execute([$id]);
    jsonResponse(['ok' => true]);
}

jsonError('Method not allowed.', 405);
