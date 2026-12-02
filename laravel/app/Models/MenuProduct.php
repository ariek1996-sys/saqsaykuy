<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MenuProduct extends Model
{
    protected $table = 'menu_products';

    protected $fillable = [
        'name',
        'category',
        'price',
        'status',
        'badge',
        'description',
        'image',
        'orders',
        'sales',
    ];

    protected $casts = [
        'price' => 'float',
        'orders' => 'integer',
        'sales' => 'float',
    ];

    public function toApiArray(): array
    {
        return [
            'id' => (int) $this->id,
            'name' => (string) $this->name,
            'category' => (string) $this->category,
            'price' => (float) $this->price,
            'status' => (string) $this->status,
            'badge' => (string) ($this->badge ?? ''),
            'desc' => (string) ($this->description ?? ''),
            'image' => (string) ($this->image ?? ''),
            'orders' => (int) $this->orders,
            'sales' => (float) $this->sales,
        ];
    }
}
