<?php
declare(strict_types=1);
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? '');

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($action === 'me' && $method === 'GET') {
    startSecureSession();
    if (empty($_SESSION['admin_user'])) {
        jsonError('Not authenticated.', 401);
    }
    jsonResponse([
        'user' => $_SESSION['admin_user'],
        'csrfToken' => ensureCsrfToken(),
        'isDemoMode' => false,
    ]);
}

if ($action === 'login' && $method === 'POST') {
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if ($email === '' || $password === '') {
        jsonError('Please enter email and password.', 400);
    }

    $pdo = getDb();
    $stmt = $pdo->prepare('SELECT * FROM admin_users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        jsonError('Invalid email or password.', 401);
    }

    if (!empty($user['locked_until']) && strtotime((string)$user['locked_until']) > time()) {
        jsonError('Too many failed attempts. Please wait 15 minutes and try again.', 429);
    }

    if (!password_verify($password, (string)$user['password_hash'])) {
        $attempts = (int)$user['failed_attempts'] + 1;
        $lockUntil = $attempts >= 5 ? date('Y-m-d H:i:s', time() + 900) : null;
        $upd = $pdo->prepare('UPDATE admin_users SET failed_attempts = ?, locked_until = ? WHERE id = ?');
        $upd->execute([$attempts >= 5 ? 0 : $attempts, $lockUntil, $user['id']]);
        jsonError('Invalid email or password.', 401);
    }

    $pdo->prepare('UPDATE admin_users SET failed_attempts = 0, locked_until = NULL WHERE id = ?')
        ->execute([$user['id']]);

    startSecureSession();
    session_regenerate_id(true);
    $_SESSION['admin_user'] = [
        'id' => (string)$user['id'],
        'name' => (string)$user['name'],
        'email' => (string)$user['email'],
        'role' => 'owner',
    ];
    $_SESSION['csrf_token'] = bin2hex(random_bytes(24));

    jsonResponse([
        'user' => $_SESSION['admin_user'],
        'csrfToken' => $_SESSION['csrf_token'],
        'isDemoMode' => false,
    ]);
}

if ($action === 'logout' && $method === 'POST') {
    startSecureSession();
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
    jsonResponse(['ok' => true]);
}

if ($action === 'change-password' && $method === 'POST') {
    $admin = requireAdmin(true);
    $body = readJsonBody();
    $current = (string)($body['currentPassword'] ?? '');
    $next = (string)($body['newPassword'] ?? '');

    if (strlen($next) < 8) {
        jsonError('New password must be at least 8 characters.', 400);
    }

    $pdo = getDb();
    $stmt = $pdo->prepare('SELECT password_hash FROM admin_users WHERE id = ? LIMIT 1');
    $stmt->execute([(int)$admin['id']]);
    $hash = (string)$stmt->fetchColumn();

    if (!password_verify($current, $hash)) {
        jsonError('Current password is incorrect.', 400);
    }

    $newHash = password_hash($next, PASSWORD_DEFAULT);
    $pdo->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')
        ->execute([$newHash, (int)$admin['id']]);

    jsonResponse(['ok' => true]);
}

jsonError('Unsupported auth action.', 404);
