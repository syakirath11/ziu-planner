<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VendorHotel extends Model
{
    protected $table = 'vendor_hotel';

    protected $fillable = [
        'nama_vendor',
        'nama_kontak',
        'nomor_telepon',
        'alamat',
    ];

    public function penawaranHotel(): HasMany
    {
        return $this->hasMany(PenawaranHotel::class, 'id_vendor');
    }
}
