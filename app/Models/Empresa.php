<?php

namespace App\Models;

use App\Notifications\DefinirPalavraPasse;
use App\Notifications\EmpresaAprovada;
use App\Notifications\EmpresaRejeitada;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;

#[Fillable(['nif', 'nome', 'morada', 'telefone', 'area_atividade'])]
class Empresa extends Model
{
    protected $table = 'empresas';

    protected $primaryKey = 'user_id';

    public $incrementing = false;

    public $timestamps = false;

    protected $attributes = [
        'estado_validacao' => 'pendente',
    ];

    protected function casts(): array
    {
        return [
            'data_validacao' => 'datetime',
            'reenvio_permitido' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // monitor responsável pela empresa
    public function responsavel(): BelongsTo
    {
        return $this->belongsTo(Monitor::class, 'responsavel_id');
    }

    // membro da coordenação que aprovou ou rejeitou
    public function validador(): BelongsTo
    {
        return $this->belongsTo(User::class, 'validado_por');
    }

    public function monitores(): HasMany
    {
        return $this->hasMany(Monitor::class, 'empresa_id');
    }

    // os monitores com a conta ativa, os únicos que podem ficar com uma oferta
    public function monitoresAtivos(): HasMany
    {
        return $this->monitores()->whereHas('user', fn ($query) => $query->whereNull('desativado_em'));
    }

    public function ofertas(): HasMany
    {
        return $this->hasMany(Oferta::class, 'empresa_id');
    }

    // aprova a empresa, avisa-a por email e envia ao responsável o email para definir a palavra-passe
    public function aprovar(User $coordenador): void
    {
        $this->forceFill([
            'estado_validacao' => 'aprovada',
            'justificacao_rejeicao' => null,
            'validado_por' => $coordenador->id,
            'data_validacao' => now(),
        ])->save();

        $this->user?->notify(new EmpresaAprovada);

        $responsavel = $this->responsavel?->user;

        if ($responsavel) {
            $token = Password::broker()->createToken($responsavel);
            $responsavel->notify(new DefinirPalavraPasse($token, $this->nome));
        }
    }

    // a justificação é obrigatória (RF13) e é enviada à empresa por email;
    // com $reenvioPermitido a empresa pode corrigir os dados e voltar a pedir a validação
    public function rejeitar(User $coordenador, string $justificacao, bool $reenvioPermitido = true): void
    {
        $this->forceFill([
            'estado_validacao' => 'rejeitada',
            'justificacao_rejeicao' => $justificacao,
            'reenvio_permitido' => $reenvioPermitido,
            'validado_por' => $coordenador->id,
            'data_validacao' => now(),
        ])->save();

        $this->user?->notify(new EmpresaRejeitada($justificacao, $reenvioPermitido));
    }

    // volta a pôr uma rejeição definitiva em "Por aprovar", a justificação anterior fica guardada para a coordenação a ver ao lado da empresa
    public function reabrirValidacao(): void
    {
        $this->forceFill([
            'estado_validacao' => 'pendente',
            'reenvio_permitido' => true,
        ])->save();
    }

    public function podeReenviar(): bool
    {
        return $this->estado_validacao === 'rejeitada' && $this->reenvio_permitido;
    }

    /**
     * Guarda os dados corrigidos e volta a pôr a empresa em "Por aprovar". A justificação
     * e a data da rejeição ficam guardadas, a coordenação vê-as ao lado da empresa.
     *
     * @param  array<string, string|null>  $dados
     */
    public function reenviar(array $dados): void
    {
        DB::transaction(function () use ($dados): void {
            $this->fill($dados);
            $this->estado_validacao = 'pendente';
            $this->save();

            // a conta tem o nome da empresa, como no registo
            $this->user?->update(['nome' => $this->nome]);
        });
    }

    /**
     * Pendente com uma rejeição anterior: a empresa corrigiu os dados ou a validação foi reaberta.
     *
     * @return Attribute<bool, never>
     */
    protected function reenviada(): Attribute
    {
        return Attribute::get(
            fn () => $this->estado_validacao === 'pendente' && $this->justificacao_rejeicao !== null,
        );
    }
}
