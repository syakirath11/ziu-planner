<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Hotel extends Model
{
    protected $table = 'hotel';

    protected $fillable = [
        'nama_hotel',
        'lokasi_hotel',
        'bintang',
    ];

    protected function casts(): array
    {
        return [
            'bintang' => 'integer',
        ];
    }

    public function penawaranHotel(): HasMany
    {
        return $this->hasMany(PenawaranHotel::class, 'id_hotel');
    }
}