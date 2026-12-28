<?php
declare(strict_types=1);
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = getDb();

if ($method === 'POST') {
    $b = readJsonBody();
    $name = trim((string)($b['name'] ?? ''));
    $phone = trim((string)($b['phone'] ?? ''));
    $email = trim((string)($b['email'] ?? ''));
    $service = trim((string)($b['serviceType'] ?? 'Thermoplastic Road Marking'));
    $message = trim((string)($b['message'] ?? ''));

    if ($name === '' || $phone === '' || $message === '') {
        jsonError('Name, phone number, and message are required.', 400);
    }

    $ins = $pdo->prepare(
        "INSERT INTO inquiries (name, phone, email, service_type, message, status) VALUES (?, ?, ?, ?, ?, 'new')"
    );
    $ins->execute([$name, $phone, $email !== '' ? $email : null, $service, $message]);
    $id = (int)$pdo->lastInsertId();

    // Best-effort email alert to owner
    $cfg = loadRssConfig();
    $to = (string)($cfg['admin_email'] ?? '');
    if ($to !== '') {
        $subject = "New Road Marking Quote Request from {$name}";
        $body = "Name: {$name}\nPhone: {$phone}\nEmail: {$email}\nService: {$service}\n\nMessage:\n{$message}\n";
        @mail($to, $subject, $body, "From: noreply@roadsafetysolutionbd.com\r\n");
    }

    jsonResponse([
        'id' => (string)$id,
        'name' => $name,
        'phone' => $phone,
        'email' => $email,
        'serviceType' => $service,
        'message' => $message,
        'status' => 'new',
        'createdAt' => date('c'),
    ], 201);
}

if ($method === 'GET') {
    requireAdmin(false);
    $rows = $pdo->query('SELECT * FROM inquiries ORDER BY created_at DESC')->fetchAll();
    $out = array_map(fn($r) => [
        'id' => (string)$r['id'],
        'name' => (string)$r['name'],
        'phone' => (string)$r['phone'],
        'email' => (string)($r['email'] ?? ''),
        'serviceType' => (string)($r['service_type'] ?? ''),
        'message' => (string)$r['message'],
        'status' => (string)$r['status'],
        'createdAt' => (string)$r['created_at'],
    ], $rows);
    jsonResponse($out);
}

if ($method === 'PATCH') {
    requireAdmin(true);
    $id = (int)($_GET['id'] ?? 0);
    $b = readJsonBody();
    $status = (string)($b['status'] ?? 'new');
    if (!in_array($status, ['new', 'contacted', 'quoted', 'archived'], true)) {
        jsonError('Invalid status.', 400);
    }
    $pdo->prepare('UPDATE inquiries SET status = ? WHERE id = ?')->execute([$status, $id]);
    jsonResponse(['ok' => true]);
}

if ($method === 'DELETE') {
    requireAdmin(true);
    $id = (int)($_GET['id'] ?? 0);
    $pdo->prepare('DELETE FROM inquiries WHERE id = ?')->execute([$id]);
    jsonResponse(['ok' => true]);
}

jsonError('Method not allowed.', 405);
