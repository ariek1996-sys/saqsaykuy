<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\TableBlock;
use App\Services\ReservationDomainService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ReservationController extends Controller
{
    public function __construct(
        private readonly ReservationDomainService $domain
    ) {}

    /**
     * GET /api/reservations
     * Devuelve la agenda ordenada y las mesas bloqueadas en el formato esperado por React.
     */
    public function index(): JsonResponse
    {
        $rows = Reservation::query()
            ->orderBy('date')
            ->orderBy('time')
            ->get()
            ->map(fn (Reservation $r) => $r->toApiArray())
            ->values();

        $blockedTables = TableBlock::query()
            ->orderBy('table_id')
            ->get()
            ->map(fn (TableBlock $b) => $b->toApiArray())
            ->values();

        return response()
            ->json(['rows' => $rows, 'blockedTables' => $blockedTables])
            ->header('Cache-Control', 'no-store');
    }

    /**
     * GET /api/reservations/lookup/{code}
     * Permite consultar una reserva por su código de ticket (#XXXXXXXX) o UUID.
     */
    public function lookup(string $code): JsonResponse
    {
        $result = $this->domain->findByCode($code);
        if (! $result['reservation']) {
            $status = str_contains((string) $result['error'], 'mínimo 6') ? 400 : 404;

            return response()->json(['error' => $result['error']], $status);
        }

        return response()->json(['row' => $result['reservation']->toApiArray()]);
    }

    /**
     * POST /api/reservations
     * Crea una reserva validando reglas de negocio, bloqueos de mesa y solapamientos en transacción.
     */
    public function store(Request $request): JsonResponse
    {
        $payload = $this->extractPayload($request);
        $error = $this->domain->validatePayload($payload);
        if ($error !== null) {
            return response()->json(['error' => $error], 400);
        }

        return DB::transaction(function () use ($payload): JsonResponse {
            $block = $this->domain->getBlockForTable($payload['table']);
            if ($block !== null) {
                return response()->json([
                    'error' => "La Mesa {$payload['table']} está bloqueada temporalmente ({$block->reason}). Elige otra mesa.",
                ], 409);
            }

            if ($this->domain->hasOverlap(
                $payload['date'],
                $payload['table'],
                $payload['time'],
                $payload['duration']
            )) {
                return response()->json([
                    'error' => 'Esta mesa ya está reservada en ese horario. Elige otra mesa u hora.',
                ], 409);
            }

            $reservation = Reservation::create([
                'id' => (string) Str::uuid(),
                'name' => $payload['name'],
                'phone' => $payload['phone'],
                'date' => $payload['date'],
                'time' => $payload['time'],
                'duration' => $payload['duration'],
                'guests' => $payload['guests'],
                'table_id' => $payload['table'],
                'notes' => $payload['notes'],
                'status' => 'confirmed',
                'version' => 1,
            ]);

            return response()->json(['row' => $reservation->toApiArray()], 201);
        });
    }

    /**
     * PUT /api/reservations
     * Edita una reserva existente aplicando control de concurrencia optimista (version).
     */
    public function update(Request $request): JsonResponse
    {
        $id = $request->input('id');
        $version = $request->input('version');
        if (! is_string($id) || $id === '' || ! is_int($version)) {
            return response()->json(['error' => 'Identificador o versión inválidos.'], 400);
        }

        $payload = $this->extractPayload($request);
        $error = $this->domain->validatePayload($payload);
        if ($error !== null) {
            return response()->json(['error' => $error], 400);
        }

        return DB::transaction(function () use ($id, $version, $payload): JsonResponse {
            $block = $this->domain->getBlockForTable($payload['table']);
            if ($block !== null) {
                return response()->json([
                    'error' => "La Mesa {$payload['table']} está bloqueada temporalmente ({$block->reason}). Elige otra mesa.",
                ], 409);
            }

            if ($this->domain->hasOverlap(
                $payload['date'],
                $payload['table'],
                $payload['time'],
                $payload['duration'],
                $id
            )) {
                return response()->json([
                    'error' => 'Esta mesa ya está reservada en ese horario. Elige otra mesa u hora.',
                ], 409);
            }

            $affected = Reservation::query()
                ->where('id', $id)
                ->where('version', $version)
                ->where('status', 'confirmed')
                ->update([
                    'name' => $payload['name'],
                    'phone' => $payload['phone'],
                    'date' => $payload['date'],
                    'time' => $payload['time'],
                    'duration' => $payload['duration'],
                    'guests' => $payload['guests'],
                    'table_id' => $payload['table'],
                    'notes' => $payload['notes'],
                    'version' => $version + 1,
                ]);

            if ($affected === 0) {
                return response()->json([
                    'error' => 'La reserva cambió en otra sesión. Cierra el formulario y vuelve a abrirla.',
                ], 409);
            }

            $fresh = Reservation::findOrFail($id);

            return response()->json(['row' => $fresh->toApiArray()]);
        });
    }

    /**
     * PATCH /api/reservations
     * Bloquea o desbloquea una mesa desde el panel administrativo.
     */
    public function toggleTableBlock(Request $request): JsonResponse
    {
        $tableId = (int) $request->input('table', 0);
        $blocked = $request->input('blocked');

        if (! isset(ReservationDomainService::TABLES_CAP[$tableId]) || ! is_bool($blocked)) {
            return response()->json(['error' => 'Parámetros de bloqueo de mesa inválidos.'], 400);
        }

        if ($blocked) {
            $reason = trim((string) $request->input('reason', 'Bloqueada por administración'));
            if ($reason === '') {
                $reason = 'Bloqueada por administración';
            }

            TableBlock::updateOrCreate(
                ['table_id' => $tableId],
                [
                    'reason' => mb_substr($reason, 0, 120),
                    'blocked_at' => now(),
                ]
            );
        } else {
            TableBlock::where('table_id', $tableId)->delete();
        }

        $blockedTables = TableBlock::query()
            ->orderBy('table_id')
            ->get()
            ->map(fn (TableBlock $b) => $b->toApiArray())
            ->values();

        return response()->json(['blockedTables' => $blockedTables]);
    }

    /**
     * DELETE /api/reservations
     * Cancelación lógica (conserva auditoría) por { id, version } o por { code } del ticket cliente.
     */
    public function destroy(Request $request): JsonResponse
    {
        $code = $request->input('code');
        if (is_string($code) && trim($code) !== '') {
            $lookup = $this->domain->findByCode($code);
            if (! $lookup['reservation']) {
                $status = str_contains((string) $lookup['error'], 'mínimo 6') ? 400 : 404;

                return response()->json(['error' => $lookup['error']], $status);
            }

            /** @var Reservation $target */
            $target = $lookup['reservation'];
            if ($target->status !== 'confirmed') {
                return response()->json(['error' => 'Esta reserva ya fue cancelada anteriormente.'], 409);
            }

            $id = $target->id;
            $version = $target->version;
        } else {
            $id = $request->input('id');
            $version = $request->input('version');
            if (! is_string($id) || $id === '' || ! is_int($version)) {
                return response()->json(['error' => 'Identificador o versión inválidos.'], 400);
            }
        }

        $affected = Reservation::query()
            ->where('id', $id)
            ->where('version', $version)
            ->where('status', 'confirmed')
            ->update([
                'status' => 'cancelled',
                'version' => $version + 1,
            ]);

        if ($affected === 0) {
            return response()->json([
                'error' => 'La reserva cambió en otra sesión. Actualiza la agenda y vuelve a intentar.',
            ], 409);
        }

        $fresh = Reservation::findOrFail($id);

        return response()->json(['row' => $fresh->toApiArray()]);
    }

    private function extractPayload(Request $request): array
    {
        return [
            'name' => trim((string) $request->input('name', '')),
            'phone' => (string) $request->input('phone', ''),
            'date' => (string) $request->input('date', ''),
            'time' => (string) $request->input('time', ''),
            'duration' => (int) $request->input('duration', 0),
            'guests' => (int) $request->input('guests', 0),
            'table' => (int) $request->input('table', 0),
            'notes' => (string) $request->input('notes', ''),
        ];
    }
}
