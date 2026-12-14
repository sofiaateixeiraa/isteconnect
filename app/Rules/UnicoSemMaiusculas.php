<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Facades\DB;
use Illuminate\Translation\PotentiallyTranslatedString;

/**
 * Como o Rule::unique, mas sem contar maiúsculas, para bater com os índices únicos
 * sobre lower(coluna) da base de dados (ex.: "Redes" e "redes" contam como iguais).
 * Sem isto, o Postgres recusava o valor repetido com um erro 500.
 */
class UnicoSemMaiusculas implements ValidationRule
{
    /**
     * A tabela e a coluna vão diretas para o SQL, por isso têm de ser texto fixo
     * escrito no código (literal-string), nunca algo que venha do pedido.
     *
     * @param  literal-string  $tabela
     * @param  literal-string  $coluna
     * @param  literal-string  $colunaId
     */
    public function __construct(
        private string $tabela,
        private string $coluna,
        private string $mensagem,
        private ?int $ignorarId = null,
        private string $colunaId = 'id', // a chave da tabela (ex.: alunos usa user_id)
    ) {}

    /**
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $existe = DB::table($this->tabela)
            ->whereRaw('lower('.$this->coluna.') = ?', [mb_strtolower((string) $value)])
            ->when($this->ignorarId !== null, fn ($query) => $query->where($this->colunaId, '!=', $this->ignorarId))
            ->exists();

        if ($existe) {
            $fail($this->mensagem);
        }
    }
}
