<?php
/**
 * API REST de Reservas · Restaurante Saqsaykuy (Apache + PHP 8 + MySQL XAMPP)
 * Endpoints: GET, POST, PUT, DELETE
 * Garantiza reglas de negocio en zona horaria America/Lima, prevención de solapamientos
 * y bloqueo optimista por versión.
 */

declare(strict_types=1);

require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

const TABLES_CAP = [
    1 => 2,
    2 => 2,
    3 => 4,
    4 => 4,
    5 => 6,
    6 => 8,
];

const SELECT_COLUMNS = 'id, name, phone, date, time, duration, guests, table_id AS `table`, notes, status, version';

function respond(array $payload, int $status = 200): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonInput(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 10000) {
        respond(['error' => 'Datos de reserva inválidos.'], 400);
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        respond(['error' => 'Datos de reserva inválidos.'], 400);
    }
    return $decoded;
}

function toMinutes(string $time): int {
    [$h, $m] = array_map('intval', explode(':', $time));
    return $h * 60 + $m;
}

function isValidDateStr(string $date): bool {
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        return false;
    }
    $dt = DateTimeImmutable::createFromFormat('!Y-m-d', $date, new DateTimeZone('America/Lima'));
    return $dt !== false && $dt->format('Y-m-d') === $date;
}

function validateReservation(array $r): string {
    $name = trim((string) ($r['name'] ?? ''));
    if ($name === '' || mb_strlen($name) > 80) {
        return 'Escribe un nombre de entre 1 y 80 caracteres.';
    }
    $phone = (string) ($r['phone'] ?? '');
    if (!preg_match('/^[0-9 +()-]{7,20}$/', $phone)) {
        return 'Ingresa un teléfono válido (7 a 20 caracteres).';
    }
    $date = (string) ($r['date'] ?? '');
    if (!isValidDateStr($date)) {
        return 'Selecciona una fecha válida.';
    }
    $time = (string) ($r['time'] ?? '');
    if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $time)) {
        return 'Selecciona una hora válida.';
    }

    $tz = new DateTimeZone('America/Lima');
    $visit = DateTimeImmutable::createFromFormat('!Y-m-d H:i', "{$date} {$time}", $tz);
    $now = new DateTimeImmutable('now', $tz);
    if ($visit === false || $visit <= $now) {
        return 'Selecciona una fecha y hora futuras.';
    }

    $mins = toMinutes($time);
    if ($mins % 15 !== 0) {
        return 'Selecciona una hora en intervalos de 15 minutos.';
    }

    $notes = (string) ($r['notes'] ?? '');
    if (mb_strlen($notes) > 250) {
        return 'Las notas admiten hasta 250 caracteres.';
    }

    $duration = (int) ($r['duration'] ?? 0);
    if (!in_array($duration, [60, 90, 120], true)) {
        return 'Selecciona una duración válida.';
    }

    $guests = (int) ($r['guests'] ?? 0);
    if ($guests < 1 || $guests > 8) {
        return 'El grupo debe tener de 1 a 8 personas.';
    }

    if ($mins < 720 || ($mins + $duration) > 1380) {
        return 'El horario de atención es de 12:00 a 23:00.';
    }

    $table = (int) ($r['table'] ?? 0);
    if (!isset(TABLES_CAP[$table]) || TABLES_CAP[$table] < $guests) {
        return 'Elige una mesa con capacidad suficiente.';
    }

    return '';
}

function hasOverlap(PDO $pdo, string $date, int $tableId, string $time, int $duration, ?string $excludeId = null): bool {
    $newStart = toMinutes($time);
    $newEnd = $newStart + $duration;

    $sql = "
        SELECT COUNT(*) FROM `reservations`
        WHERE `status` = 'confirmed'
          AND `date` = :date
          AND `table_id` = :table_id
          " . ($excludeId !== null ? "AND `id` <> :exclude_id " : "") . "
          AND :new_start < (CAST(SUBSTRING(`time`, 1, 2) AS UNSIGNED) * 60 + CAST(SUBSTRING(`time`, 4, 2) AS UNSIGNED) + `duration`)
          AND (CAST(SUBSTRING(`time`, 1, 2) AS UNSIGNED) * 60 + CAST(SUBSTRING(`time`, 4, 2) AS UNSIGNED)) < :new_end
    ";
    $stmt = $pdo->prepare($sql);
    $params = [
        ':date'      => $date,
        ':table_id'  => $tableId,
        ':new_start' => $newStart,
        ':new_end'   => $newEnd,
    ];
    if ($excludeId !== null) {
        $params[':exclude_id'] = $excludeId;
    }
    $stmt->execute($params);
    return (int) $stmt->fetchColumn() > 0;
}

function normalizeRow(array $row): array {
    return [
        'id'       => (string) $row['id'],
        'name'     => (string) $row['name'],
        'phone'    => (string) $row['phone'],
        'date'     => (string) $row['date'],
        'time'     => (string) $row['time'],
        'duration' => (int) $row['duration'],
        'guests'   => (int) $row['guests'],
        'table'    => (int) $row['table'],
        'notes'    => (string) $row['notes'],
        'status'   => (string) $row['status'],
        'version'  => (int) $row['version'],
    ];
}

function generateUuidV4(): string {
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
}

try {
    $pdo = saqsaykuy_pdo();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        $stmt = $pdo->query('SELECT ' . SELECT_COLUMNS . ' FROM `reservations` ORDER BY `date`, `time`');
        $rows = array_map('normalizeRow', $stmt->fetchAll());
        respond(['rows' => $rows]);
    }

    if ($method === 'POST' || $method === 'PUT') {
        $p = readJsonInput();
        $editing = ($method === 'PUT');

        $record = [
            'name'     => trim((string) ($p['name'] ?? '')),
            'phone'    => (string) ($p['phone'] ?? ''),
            'date'     => (string) ($p['date'] ?? ''),
            'time'     => (string) ($p['time'] ?? ''),
            'duration' => (int) ($p['duration'] ?? 0),
            'guests'   => (int) ($p['guests'] ?? 0),
            'table'    => (int) ($p['table'] ?? 0),
            'notes'    => (string) ($p['notes'] ?? ''),
        ];

        $err = validateReservation($record);
        if ($err !== '') {
            respond(['error' => $err], 400);
        }

        $excludeId = $editing ? (string) ($p['id'] ?? '') : null;
        if (hasOverlap($pdo, $record['date'], $record['table'], $record['time'], $record['duration'], $excludeId)) {
            respond(['error' => 'Esta mesa ya está reservada en ese horario. Elige otra mesa u hora.'], 409);
        }

        if ($editing) {
            if (!isset($p['id']) || !is_string($p['id']) || !isset($p['version']) || !is_int($p['version'])) {
                respond(['error' => 'Identificador o versión inválidos.'], 400);
            }
            $upd = $pdo->prepare("
                UPDATE `reservations`
                SET `name` = :name, `phone` = :phone, `date` = :date, `time` = :time,
                    `duration` = :duration, `guests` = :guests, `table_id` = :table_id,
                    `notes` = :notes, `version` = `version` + 1
                WHERE `id` = :id AND `version` = :version AND `status` = 'confirmed'
            ");
            $upd->execute([
                ':name'     => $record['name'],
                ':phone'    => $record['phone'],
                ':date'     => $record['date'],
                ':time'     => $record['time'],
                ':duration' => $record['duration'],
                ':guests'   => $record['guests'],
                ':table_id' => $record['table'],
                ':notes'    => $record['notes'],
                ':id'       => $p['id'],
                ':version'  => $p['version'],
            ]);
            if ($upd->rowCount() === 0) {
                respond(['error' => 'La reserva cambió en otra sesión. Cierra el formulario y vuelve a abrirla.'], 409);
            }
            $sel = $pdo->prepare('SELECT ' . SELECT_COLUMNS . ' FROM `reservations` WHERE `id` = :id');
            $sel->execute([':id' => $p['id']]);
            $row = $sel->fetch();
            respond(['row' => normalizeRow($row)], 200);
        }

        $id = generateUuidV4();
        $ins = $pdo->prepare("
            INSERT INTO `reservations` (`id`, `name`, `phone`, `date`, `time`, `duration`, `guests`, `table_id`, `notes`)
            VALUES (:id, :name, :phone, :date, :time, :duration, :guests, :table_id, :notes)
        ");
        $ins->execute([
            ':id'       => $id,
            ':name'     => $record['name'],
            ':phone'    => $record['phone'],
            ':date'     => $record['date'],
            ':time'     => $record['time'],
            ':duration' => $record['duration'],
            ':guests'   => $record['guests'],
            ':table_id' => $record['table'],
            ':notes'    => $record['notes'],
        ]);

        $sel = $pdo->prepare('SELECT ' . SELECT_COLUMNS . ' FROM `reservations` WHERE `id` = :id');
        $sel->execute([':id' => $id]);
        $row = $sel->fetch();
        respond(['row' => normalizeRow($row)], 201);
    }

    if ($method === 'DELETE') {
        $p = readJsonInput();
        if (!isset($p['id']) || !is_string($p['id']) || !isset($p['version']) || !is_int($p['version'])) {
            respond(['error' => 'Identificador o versión inválidos.'], 400);
        }
        $upd = $pdo->prepare("
            UPDATE `reservations`
            SET `status` = 'cancelled', `version` = `version` + 1
            WHERE `id` = :id AND `version` = :version AND `status` = 'confirmed'
        ");
        $upd->execute([':id' => $p['id'], ':version' => $p['version']]);
        if ($upd->rowCount() === 0) {
            respond(['error' => 'La reserva cambió en otra sesión. Actualiza la agenda y vuelve a intentar.'], 409);
        }
        $sel = $pdo->prepare('SELECT ' . SELECT_COLUMNS . ' FROM `reservations` WHERE `id` = :id');
        $sel->execute([':id' => $p['id']]);
        $row = $sel->fetch();
        respond(['row' => normalizeRow($row)], 200);
    }

    respond(['error' => 'Método HTTP no soportado.'], 405);
} catch (PDOException $e) {
    $msg = $e->getMessage();
    if (str_contains($msg, 'reservation_conflict')) {
        respond(['error' => 'Esta mesa ya está reservada en ese horario. Elige otra mesa u hora.'], 409);
    }
    respond(['error' => 'No se pudo conectar con MySQL (verifica que MySQL esté iniciado en XAMPP).'], 503);
} catch (Throwable $e) {
    respond(['error' => 'Error interno del servidor PHP.'], 500);
}
