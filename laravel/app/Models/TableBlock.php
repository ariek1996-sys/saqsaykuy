<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TableBlock extends Model
{
    protected $table = 'table_blocks';

    protected $primaryKey = 'table_id';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = [
        'table_id',
        'reason',
        'blocked_at',
    ];

    protected $casts = [
        'table_id' => 'integer',
    ];

    public function toApiArray(): array
    {
        return [
            'table' => (int) $this->table_id,
            'reason' => (string) $this->reason,
            'blockedAt' => (string) $this->blocked_at,
        ];
    }
}
