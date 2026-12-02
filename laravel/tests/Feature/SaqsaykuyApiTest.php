<?php

namespace Tests\Feature;

use Database\Seeders\MenuProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SaqsaykuyApiTest extends TestCase
{
    use RefreshDatabase;

    private function sampleReservation(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Carmen Velásquez',
            'phone' => '987 654 321',
            'date' => '2030-08-15',
            'time' => '20:00',
            'duration' => 90,
            'guests' => 4,
            'table' => 3,
            'notes' => 'Aniversario junto a la ventana',
        ], $overrides);
    }

    public function test_health_endpoint_reports_laravel_and_database_status(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('timezone', 'America/Lima')
            ->assertJsonPath('database.connected', true);
    }

    public function test_can_create_list_and_prevent_overlapping_reservations(): void
    {
        $created = $this->postJson('/api/reservations', $this->sampleReservation());
        $created->assertCreated()
            ->assertJsonPath('row.name', 'Carmen Velásquez')
            ->assertJsonPath('row.table', 3)
            ->assertJsonPath('row.status', 'confirmed')
            ->assertJsonPath('row.version', 1);

        // Solapamiento parcial (20:30 cruza con 20:00-21:30) debe rechazarse con 409
        $overlap = $this->postJson('/api/reservations', $this->sampleReservation([
            'name' => 'Conflicto Horario',
            'time' => '20:30',
        ]));
        $overlap->assertStatus(409);

        // Turno contiguo exacto (21:30) debe aceptarse
        $contiguous = $this->postJson('/api/reservations', $this->sampleReservation([
            'name' => 'Turno Contiguo',
            'time' => '21:30',
            'duration' => 60,
        ]));
        $contiguous->assertCreated();

        $list = $this->getJson('/api/reservations');
        $list->assertOk()
            ->assertJsonCount(2, 'rows')
            ->assertJsonCount(0, 'blockedTables');
    }

    public function test_optimistic_locking_protects_updates_and_cancellations(): void
    {
        $row = $this->postJson('/api/reservations', $this->sampleReservation())
            ->assertCreated()
            ->json('row');

        // Primera edición válida pasa a versión 2
        $edit = $this->putJson('/api/reservations', $this->sampleReservation([
            'id' => $row['id'],
            'version' => 1,
            'name' => 'Carmen Actualizada',
            'time' => '19:30',
        ]));
        $edit->assertOk()
            ->assertJsonPath('row.name', 'Carmen Actualizada')
            ->assertJsonPath('row.version', 2);

        // Edición concurrente obsoleta (versión 1) debe fallar con 409
        $staleEdit = $this->putJson('/api/reservations', $this->sampleReservation([
            'id' => $row['id'],
            'version' => 1,
            'name' => 'Intento Obsoleto',
        ]));
        $staleEdit->assertStatus(409);
    }

    public function test_client_can_lookup_and_cancel_reservation_by_ticket_code(): void
    {
        $row = $this->postJson('/api/reservations', $this->sampleReservation())
            ->assertCreated()
            ->json('row');

        $code = $row['code'];

        // Consulta por código de ticket (#XXXXXXXX)
        $this->getJson("/api/reservations/lookup/{$code}")
            ->assertOk()
            ->assertJsonPath('row.id', $row['id']);

        // Cancelación del cliente enviando el código del ticket
        $cancel = $this->deleteJson('/api/reservations', ['code' => "#{$code}"]);
        $cancel->assertOk()
            ->assertJsonPath('row.status', 'cancelled')
            ->assertJsonPath('row.version', 2);

        // Tras cancelar, la misma mesa y horario quedan libres nuevamente
        $this->postJson('/api/reservations', $this->sampleReservation(['name' => 'Nuevo Comensal']))
            ->assertCreated();
    }

    public function test_admin_can_block_and_unblock_tables_enforcing_409_on_booking(): void
    {
        // Bloquear Mesa 4 por Mantenimiento
        $block = $this->patchJson('/api/reservations', [
            'table' => 4,
            'blocked' => true,
            'reason' => 'Mantenimiento',
        ]);
        $block->assertOk()
            ->assertJsonCount(1, 'blockedTables')
            ->assertJsonPath('blockedTables.0.table', 4)
            ->assertJsonPath('blockedTables.0.reason', 'Mantenimiento');

        // Intentar reservar en Mesa 4 bloqueada debe devolver 409 Conflict
        $this->postJson('/api/reservations', $this->sampleReservation(['table' => 4]))
            ->assertStatus(409);

        // Desbloquear Mesa 4
        $this->patchJson('/api/reservations', [
            'table' => 4,
            'blocked' => false,
        ])->assertOk()
            ->assertJsonCount(0, 'blockedTables');

        // Ahora sí permite reservar Mesa 4
        $this->postJson('/api/reservations', $this->sampleReservation(['table' => 4]))
            ->assertCreated();
    }

    public function test_menu_api_lists_creates_and_toggles_stock(): void
    {
        $this->seed(MenuProductSeeder::class);

        $this->getJson('/api/menu')
            ->assertOk()
            ->assertJsonPath('stats.total', 18)
            ->assertJsonPath('stats.availableCount', 17)
            ->assertJsonPath('stats.outOfStockCount', 1);

        // Reactivar Picarones (id 8)
        $this->patchJson('/api/menu/8/toggle-status')
            ->assertOk()
            ->assertJsonPath('product.status', 'disponible');

        // Crear nuevo plato criollo
        $this->postJson('/api/menu', [
            'name' => 'Tacu tacu con mariscos',
            'category' => 'Platos criollos',
            'price' => 54,
            'badge' => 'Especial del chef',
            'desc' => 'Frijol canario crocante con salsa de mariscos al ají amarillo.',
        ])->assertCreated()
            ->assertJsonPath('product.name', 'Tacu tacu con mariscos');
    }
}
