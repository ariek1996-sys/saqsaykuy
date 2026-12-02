<?php
/**
 * Conexión PDO a MySQL / MariaDB para XAMPP (Apache + MySQL).
 * Configuración estándar de XAMPP: host 127.0.0.1, usuario root, clave vacía.
 */

declare(strict_types=1);

date_default_timezone_set('America/Lima');

function saqsaykuy_pdo(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = getenv('SAQSAYKUY_DB_HOST') ?: '127.0.0.1';
    $port = getenv('SAQSAYKUY_DB_PORT') ?: '3306';
    $db   = getenv('SAQSAYKUY_DB_NAME') ?: 'saqsaykuy_db';
    $user = getenv('SAQSAYKUY_DB_USER') ?: 'root';
    $pass = getenv('SAQSAYKUY_DB_PASS') !== false ? (string) getenv('SAQSAYKUY_DB_PASS') : '';

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO("mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4", $user, $pass, $options);
    } catch (PDOException $e) {
        // Si la base de datos aún no existe (código 1049), se inicializa automáticamente
        if ((int) ($e->errorInfo[1] ?? 0) === 1049) {
            $bootstrap = new PDO("mysql:host={$host};port={$port};charset=utf8mb4", $user, $pass, $options);
            $bootstrap->exec("CREATE DATABASE IF NOT EXISTS `{$db}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            $pdo = new PDO("mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4", $user, $pass, $options);
        } else {
            throw $e;
        }
    }

    // Garantizar que la tabla exista incluso si no se importó manualmente en phpMyAdmin
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `reservations` (
            `id` VARCHAR(64) NOT NULL,
            `name` VARCHAR(80) NOT NULL,
            `phone` VARCHAR(20) NOT NULL,
            `date` CHAR(10) NOT NULL,
            `time` CHAR(5) NOT NULL,
            `duration` INT NOT NULL,
            `guests` INT NOT NULL,
            `table_id` INT NOT NULL,
            `notes` VARCHAR(250) NOT NULL DEFAULT '',
            `status` VARCHAR(16) NOT NULL DEFAULT 'confirmed',
            `version` INT NOT NULL DEFAULT 1,
            `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            INDEX `idx_reservation_day_table` (`date`, `table_id`, `status`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    return $pdo;
}
