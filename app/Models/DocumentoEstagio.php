<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// plano de trabalho ou relatório final de um estágio; um por tipo
class DocumentoEstagio extends Model
{
    protected $table = 'documentos_estagio';

    public $timestamps = false;

    protected $attributes = [
        'estado' => 'entregue',
    ];

    protected function casts(): array
    {
        return [
            'enviado_em' => 'datetime',
            'data_validacao' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Estagio, $this>
     */
    public function estagio(): BelongsTo
    {
        return $this->belongsTo(Estagio::class, 'estagio_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function enviadoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'enviado_por');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function validadoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'validado_por');
    }
}
