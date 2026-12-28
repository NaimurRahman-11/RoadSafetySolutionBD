<?php
/**
 * Loads server configuration from /home/<cpaneluser>/rss-config.php (OUTSIDE public_html)
 * so database passwords are never publicly reachable.
 */
declare(strict_types=1);

function loadRssConfig(): array {
    static $cfg = null;
    if ($cfg !== null) return $cfg;

    $candidates = [
        dirname(__DIR__, 2) . '/rss-config.php', // /home/user/rss-config.php (recommended)
        dirname(__DIR__) . '/rss-config.php',    // fallback
        __DIR__ . '/config.local.php',           // local dev override (gitignored)
    ];

    foreach ($candidates as $path) {
        if (is_file($path)) {
            $loaded = require $path;
            if (is_array($loaded)) {
                $cfg = $loaded;
                return $cfg;
            }
        }
    }

    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'error' => 'Server config missing. Place rss-config.php one folder above public_html/.',
    ]);
    exit;
}
