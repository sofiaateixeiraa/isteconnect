<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// projeto que o aluno mostra no perfil, com as tecnologias usadas
#[Fillable(['titulo', 'descricao', 'tecnologias', 'url'])]
class AlunoProjeto extends Model
{
    protected $table = 'aluno_projetos';

    const UPDATED_AT = null;

    protected $attributes = [
        'tecnologias' => '[]',
    ];

    protected function casts(): array
    {
        return [
            'tecnologias' => 'array',
        ];
    }

    /**
     * @return BelongsTo<Aluno, $this>
     */
    public function aluno(): BelongsTo
    {
        return $this->belongsTo(Aluno::class, 'aluno_id');
    }
}
