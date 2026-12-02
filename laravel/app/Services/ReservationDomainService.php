<?php

namespace App\Services;

use App\Models\Reservation;
use App\Models\TableBlock;
use DateTimeImmutable;
use DateTimeZone;

class ReservationDomainService
{
    public const TIMEZONE = 'America/Lima';

    public const TABLES_CAP = [
        1 => 2,
        2 => 2,
        3 => 4,
        4 => 4,
        5 => 6,
        6 => 8,
    ];

    public function toMinutes(string $time): int
    {
        [$h, $m] = array_map('intval', explode(':', $time));

        return $h * 60 + $m;
    }

    public function isValidDate(string $date): bool
    {
        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            return false;
        }

        $dt = DateTimeImmutable::createFromFormat('!Y-m-d', $date, new DateTimeZone(self::TIMEZONE));

        return $dt !== false && $dt->format('Y-m-d') === $date;
    }

    public function normalizeCode(string $rawCode): string
    {
        $clean = preg_replace('/\s+/', '', ltrim(trim($rawCode), '#')) ?? '';

        return strtoupper($clean);
    }

    /**
     * Valida todas las reglas de negocio del restaurante en zona horaria oficial de Perú (America/Lima).
     */
    public function validatePayload(array $r, ?DateTimeImmutable $now = null): ?string
    {
        $name = trim((string) ($r['name'] ?? ''));
        if ($name === '' || mb_strlen($name) > 80) {
            return 'Escribe un nombre de entre 1 y 80 caracteres.';
        }

        $phone = (string) ($r['phone'] ?? '');
        if (! preg_match('/^[0-9 +()-]{7,20}$/', $phone)) {
            return 'Ingresa un teléfono válido (7 a 20 caracteres).';
        }

        $date = (string) ($r['date'] ?? '');
        if (! $this->isValidDate($date)) {
            return 'Selecciona una fecha válida.';
        }

        $time = (string) ($r['time'] ?? '');
        if (! preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $time)) {
            return 'Selecciona una hora válida.';
        }

        $tz = new DateTimeZone(self::TIMEZONE);
        $visit = DateTimeImmutable::createFromFormat('!Y-m-d H:i', "{$date} {$time}", $tz);
        $referenceNow = $now ?? new DateTimeImmutable('now', $tz);
        if ($visit === false || $visit <= $referenceNow) {
            return 'Selecciona una fecha y hora futuras.';
        }

        $mins = $this->toMinutes($time);
        if ($mins % 15 !== 0) {
            return 'Selecciona una hora en intervalos de 15 minutos.';
        }

        $notes = (string) ($r['notes'] ?? '');
        if (mb_strlen($notes) > 250) {
            return 'Las notas admiten hasta 250 caracteres.';
        }

        $duration = (int) ($r['duration'] ?? 0);
        if (! in_array($duration, [60, 90, 120], true)) {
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
        if (! isset(self::TABLES_CAP[$table]) || self::TABLES_CAP[$table] < $guests) {
            return 'Elige una mesa con capacidad suficiente.';
        }

        return null;
    }

    /**
     * Regla matemática anti-solapamientos: inicioA < finB && inicioB < finA.
     */
    public function hasOverlap(
        string $date,
        int $tableId,
        string $time,
        int $duration,
        ?string $excludeId = null
    ): bool {
        $newStart = $this->toMinutes($time);
        $newEnd = $newStart + $duration;

        $existing = Reservation::confirmed()
            ->where('date', $date)
            ->where('table_id', $tableId)
            ->when($excludeId !== null, fn ($q) => $q->where('id', '<>', $excludeId))
            ->get(['time', 'duration']);

        foreach ($existing as $row) {
            $start = $this->toMinutes((string) $row->time);
            $end = $start + (int) $row->duration;
            if ($newStart < $end && $start < $newEnd) {
                return true;
            }
        }

        return false;
    }

    public function getBlockForTable(int $tableId): ?TableBlock
    {
        return TableBlock::find($tableId);
    }

    /**
     * Busca una reserva por su código de ticket (#XXXXXXXX) o ID completo.
     *
     * @return array{reservation: ?Reservation, error: ?string}
     */
    public function findByCode(string $rawCode): array
    {
        $code = $this->normalizeCode($rawCode);
        if (strlen($code) < 6) {
            return [
                'reservation' => null,
                'error' => 'Ingresa un número de reserva válido (mínimo 6 caracteres, ej. #A1B2C3D4).',
            ];
        }

        $all = Reservation::all();

        foreach ($all as $res) {
            if (strtoupper($res->id) === $code || $res->code() === $code) {
                return ['reservation' => $res, 'error' => null];
            }
        }

        $prefixMatches = $all->filter(fn (Reservation $r) => str_starts_with(strtoupper($r->id), $code));
        if ($prefixMatches->count() === 1) {
            return ['reservation' => $prefixMatches->first(), 'error' => null];
        }

        if ($prefixMatches->count() > 1) {
            return [
                'reservation' => null,
                'error' => 'Hay más de una reserva que coincide. Ingresa el código completo de 8 caracteres de tu ticket.',
            ];
        }

        return [
            'reservation' => null,
            'error' => 'No encontramos ninguna reserva con ese número. Verifica el código de tu ticket.',
        ];
    }
}
