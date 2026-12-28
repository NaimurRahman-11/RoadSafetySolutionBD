<?php
/**
 * ONE-TIME Admin Account Setup Tool
 * 1. Visit https://roadsafetysolutionbd.com/create-admin.php ONCE after importing schema.sql
 * 2. Create your admin login email & strong password
 * 3. DELETE this file from File Manager immediately afterward!
 */
declare(strict_types=1);
require_once __DIR__ . '/api/db.php';

$pdo = getDb();
$existingCount = (int)$pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
$msg = '';
$err = '';

if ($existingCount > 0) {
    $msg = 'An admin account already exists. Please DELETE create-admin.php from public_html/ right now for security!';
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim((string)($_POST['name'] ?? 'Admin'));
    $email = strtolower(trim((string)($_POST['email'] ?? '')));
    $pass = (string)($_POST['password'] ?? '');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $err = 'Please enter a valid email address.';
    } elseif (strlen($pass) < 8) {
        $err = 'Password must be at least 8 characters long.';
    } else {
        $hash = password_hash($pass, PASSWORD_DEFAULT);
        $pdo->prepare('INSERT INTO admin_users (name, email, password_hash) VALUES (?, ?, ?)')
            ->execute([$name !== '' ? $name : 'Owner', $email, $hash]);
        $existingCount = 1;
        $msg = 'Admin account created! IMPORTANT: Delete create-admin.php from File Manager now, then sign in at /admin.';
    }
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>One-Time Admin Setup — Road Safety Solutions</title>
  <style>
    body{font-family:system-ui,sans-serif;background:#11181d;color:#1e293b;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:16px}
    .card{background:#fff;border-radius:16px;padding:32px;max-width:420px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.35)}
    h1{margin:0 0 8px;font-size:22px;color:#11181d}
    p{margin:0 0 20px;font-size:13px;color:#475569;line-height:1.5}
    label{display:block;font-size:12px;font-weight:700;margin:12px 0 4px}
    input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px}
    button{margin-top:20px;width:100%;padding:12px;border:0;border-radius:10px;background:#1e7a46;color:#fff;font-weight:700;font-size:14px;cursor:pointer}
    .ok{background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46;padding:12px;border-radius:10px;font-size:13px;font-weight:600}
    .err{background:#fef2f2;border:1px solid #fca5a5;color:#991b1b;padding:10px;border-radius:10px;font-size:13px;margin-top:12px}
  </style>
</head>
<body>
  <div class="card">
    <h1>One-Time Admin Setup</h1>
    <p>Create the owner login for <strong>/admin</strong>. Delete this file immediately after setup.</p>
    <?php if ($msg): ?>
      <div class="ok"><?= htmlspecialchars($msg, ENT_QUOTES, 'UTF-8') ?></div>
      <p style="margin-top:16px"><a href="/admin" style="color:#1e7a46;font-weight:700">Go to /admin →</a></p>
    <?php else: ?>
      <form method="post">
        <label>Your Name</label>
        <input name="name" value="Road Safety Admin" required />
        <label>Admin Email</label>
        <input type="email" name="email" placeholder="roadsafetysolutions.milon@gmail.com" required />
        <label>Strong Password (min 8 chars)</label>
        <input type="password" name="password" minlength="8" required />
        <?php if ($err): ?><div class="err"><?= htmlspecialchars($err, ENT_QUOTES, 'UTF-8') ?></div><?php endif; ?>
        <button type="submit">Create Admin Account</button>
      </form>
    <?php endif; ?>
  </div>
</body>
</html>
