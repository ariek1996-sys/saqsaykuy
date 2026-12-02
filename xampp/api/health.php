<?php
/**
 * Endpoint de verificación de estado Apache + PHP + MySQL (XAMPP)
 */
declare(strict_types=1);

require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

try {
    $pdo = saqsaykuy_pdo();
    $version = (string) $pdo->query('SELECT VERSION()')->fetchColumn();
    $count = (int) $pdo->query('SELECT COUNT(*) FROM `reservations`')->fetchColumn();
    echo json_encode([
        'ok' => true,
        'stack' => 'XAMPP (Apache + PHP ' . PHP_VERSION . ' + MySQL/MariaDB)',
        'mysqlVersion' => $version,
        'database' => getenv('SAQSAYKUY_DB_NAME') ?: 'saqsaykuy_db',
        'reservationsCount' => $count,
    ], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(503);
    echo json_encode([
        'ok' => false,
        'error' => 'MySQL no disponible. Inicia Apache y MySQL en el Panel de Control de XAMPP.',
        'detail' => $e->getMessage(),
    ], JSON_UNESCAPED_UNICODE);
}
