<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    protected $table = 'reservations';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'name',
        'phone',
        'date',
        'time',
        'duration',
        'guests',
        'table_id',
        'notes',
        'status',
        'version',
    ];

    protected $casts = [
        'duration' => 'integer',
        'guests' => 'integer',
        'table_id' => 'integer',
        'version' => 'integer',
    ];

    public function scopeConfirmed(Builder $query): Builder
    {
        return $query->where('status', 'confirmed');
    }

    public function code(): string
    {
        return strtoupper(substr(trim((string) $this->id), 0, 8));
    }

    /**
     * Formato JSON 100% compatible con el frontend React (Redux reservationsSlice).
     */
    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'code' => $this->code(),
            'name' => (string) $this->name,
            'phone' => (string) $this->phone,
            'date' => (string) $this->date,
            'time' => (string) $this->time,
            'duration' => (int) $this->duration,
            'guests' => (int) $this->guests,
            'table' => (int) $this->table_id,
            'notes' => (string) ($this->notes ?? ''),
            'status' => (string) $this->status,
            'version' => (int) $this->version,
        ];
    }
}
