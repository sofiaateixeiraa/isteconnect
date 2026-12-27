<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['monitor_id', 'area_id', 'titulo', 'descricao', 'requisitos', 'data_inicio', 'data_fim', 'horario', 'localizacao', 'regime', 'vagas'])]
class Oferta extends Model
{
    public const REGIMES = ['presencial', 'remoto', 'hibrido'];

    protected $table = 'ofertas';

    protected $attributes = [
        'vagas' => 1,
        'estado' => 'rascunho',
        'regime' => 'presencial',
    ];

    protected function casts(): array
    {
        return [
            'data_inicio' => 'date',
            'data_fim' => 'date',
            'empresa_id' => 'integer',
            'criada_por' => 'integer',
        ];
    }

    public function empresa(): BelongsTo
    {
        return $this->belongsTo(Empresa::class, 'empresa_id');
    }

    public function monitor(): BelongsTo
    {
        return $this->belongsTo(Monitor::class, 'monitor_id');
    }

    // null nas ofertas antigas, que foram criadas pela empresa
    /** @return BelongsTo<User, $this> */
    public function criadaPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'criada_por');
    }

    // rascunho proposto por um monitor, à espera de a empresa o publicar
    public function propostaPorMonitor(): bool
    {
        return $this->criada_por !== null && $this->criada_por !== $this->empresa_id;
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class, 'area_id');
    }

    // Sem nenhum curso = para qualquer curso
    public function cursos(): BelongsToMany
    {
        return $this->belongsToMany(Curso::class, 'curso_oferta', 'oferta_id', 'curso_id');
    }

    public function candidaturas(): HasMany
    {
        return $this->hasMany(Candidatura::class, 'oferta_id');
    }

    // aceites pela empresa e pelo aluno: cada uma ocupa uma vaga
    public function candidaturasAceites(): HasMany
    {
        return $this->candidaturas()->where('estado', 'aceite');
    }

    public function vagasOcupadas(): int
    {
        return $this->candidaturasAceites()->count();
    }

    public function podeSerEditada(): bool
    {
        return in_array($this->estado, ['rascunho', 'publicada'], true);
    }

    public function publicar(): void
    {
        $this->forceFill(['estado' => 'publicada'])->save();
    }

    public function encerrar(): void
    {
        $this->forceFill(['estado' => 'encerrada'])->save();
    }
}
