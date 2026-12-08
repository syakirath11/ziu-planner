<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Notifiable;

class NotifikasiSistem extends Notification
{
    use Queueable;

    protected array $informasi;

    public function __construct(array $informasi)
    {
        $this->informasi = $informasi;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'judul' => $this->informasi['judul'],
            'pesan' => $this->informasi['pesan'],
            'jenis' => $this->informasi['jenis'],
            'url' => $this->informasi['url'],
            'alternatif_id' => $this->informasi['alternatif_id'] ?? null,
        ];
    }
}