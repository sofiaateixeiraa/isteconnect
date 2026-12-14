<?php

namespace App\Actions\Coordenacao;

use App\Jobs\EnviarConvite;
use App\Models\Aluno;
use App\Models\Curso;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

/**
 * Importação de alunos por CSV (A7b).
 *
 * Colunas, por esta ordem: numero, nome, email, curso (sigla), ano.
 * O separador pode ser vírgula ou ponto e vírgula (o Excel em português usa ;)
 * e a primeira linha pode ser o cabeçalho.
 */
class ImportarAlunos
{
    public const COLUNAS = ['numero', 'nome', 'email', 'curso', 'ano'];

    public const MAX_LINHAS = 500;

    /**
     * Lê o ficheiro e devolve as linhas com o número da linha no ficheiro.
     *
     * @return list<array{linha: int, numero: string, nome: string, email: string, curso: string, ano: string, colunas: int}>
     */
    public function ler(UploadedFile $ficheiro): array
    {
        $texto = (string) file_get_contents($ficheiro->getRealPath());

        // tira o BOM do UTF-8; o Excel também pode gravar em Windows-1252
        $texto = preg_replace('/^\xEF\xBB\xBF/', '', $texto) ?? $texto;

        if (! mb_check_encoding($texto, 'UTF-8')) {
            $texto = mb_convert_encoding($texto, 'UTF-8', 'Windows-1252');
        }

        $linhas = preg_split('/\r\n|\r|\n/', $texto) ?: [];
        $separador = substr_count($linhas[0] ?? '', ';') > substr_count($linhas[0] ?? '', ',') ? ';' : ',';

        $resultado = [];

        foreach ($linhas as $indice => $linha) {
            if (trim($linha) === '') {
                continue;
            }

            $celulas = array_map(trim(...), str_getcsv($linha, $separador, '"', ''));

            if ($resultado === [] && $this->eCabecalho($celulas)) {
                continue;
            }

            $resultado[] = [
                'linha' => $indice + 1,
                'numero' => $celulas[0] ?? '',
                'nome' => $celulas[1] ?? '',
                'email' => mb_strtolower($celulas[2] ?? ''),
                'curso' => $celulas[3] ?? '',
                'ano' => $celulas[4] ?? '',
                'colunas' => count($celulas),
            ];
        }

        return $resultado;
    }

    /**
     * Junta os erros de cada linha: formato, repetidos no ficheiro e já existentes na plataforma.
     *
     * @param  list<array<string, mixed>>  $linhas
     * @return list<array<string, mixed>>
     */
    public function verificar(array $linhas): array
    {
        $cursos = $this->cursosPorSigla();
        $emails = collect($linhas)->pluck('email')->filter()->values();
        $numeros = collect($linhas)->pluck('numero')->filter()->map(fn ($n) => mb_strtolower($n))->values();

        // de uma vez, para não fazer duas consultas por linha
        $emailsExistentes = $this->existentes(User::query(), 'email', $emails);
        $numerosExistentes = $this->existentes(Aluno::query(), 'numero', $numeros);

        $contagemEmails = $emails->countBy();
        $contagemNumeros = $numeros->countBy();

        return array_map(function (array $linha) use ($cursos, $emailsExistentes, $numerosExistentes, $contagemEmails, $contagemNumeros): array {
            $erros = [];

            if ($linha['colunas'] !== count(self::COLUNAS)) {
                $erros[] = "Tem {$linha['colunas']} coluna(s), eram precisas ".count(self::COLUNAS).'.';
            }

            $validador = Validator::make($linha, [
                'numero' => ['required', 'max:20'],
                'nome' => ['required', 'max:150'],
                'email' => ['required', 'email', 'max:150'],
                'curso' => ['required'],
                'ano' => ['required', 'in:1,2'],
            ], [
                'required' => 'Falta o :attribute.',
                'max' => 'O :attribute tem mais de :max caracteres.',
                'email' => 'O email não é válido.',
                'ano.in' => 'O ano tem de ser 1 ou 2.',
            ], ['numero' => 'número']);

            $erros = [...$erros, ...$validador->errors()->all()];

            $numero = mb_strtolower($linha['numero']);

            if ($numero !== '' && $numerosExistentes->contains($numero)) {
                $erros[] = 'Já existe um aluno com este número.';
            } elseif ($numero !== '' && $contagemNumeros[$numero] > 1) {
                $erros[] = 'O número está repetido no ficheiro.';
            }

            if ($linha['email'] !== '' && $emailsExistentes->contains($linha['email'])) {
                $erros[] = 'Já existe uma conta com este email.';
            } elseif ($linha['email'] !== '' && $contagemEmails[$linha['email']] > 1) {
                $erros[] = 'O email está repetido no ficheiro.';
            }

            if ($linha['curso'] !== '' && ! $cursos->has(mb_strtoupper($linha['curso']))) {
                $erros[] = "Não há nenhum curso com a sigla {$linha['curso']}.";
            }

            return [...$linha, 'erros' => $erros];
        }, $linhas);
    }

    /**
     * Cria as contas das linhas sem erros e põe os convites na fila.
     *
     * @param  list<array<string, mixed>>  $linhas
     * @return int quantos alunos foram criados
     */
    public function importar(array $linhas): int
    {
        $validas = array_filter($this->verificar($linhas), fn (array $linha) => $linha['erros'] === []);
        $cursos = $this->cursosPorSigla();

        // ninguém conhece esta palavra-passe: cada aluno define a sua pelo convite.
        // fazer o bcrypt uma vez por importação, e não uma vez por aluno, poupa muitos segundos
        $password = Hash::make(Str::password(32));

        $criados = DB::transaction(function () use ($validas, $cursos, $password): array {
            $criados = [];

            foreach ($validas as $linha) {
                $user = new User;
                $user->forceFill([
                    'nome' => $linha['nome'],
                    'email' => $linha['email'],
                    'password' => $password,
                    'roles' => ['aluno'],
                ])->save();

                $user->aluno()->create([
                    'numero' => $linha['numero'],
                    'curso_id' => $cursos[mb_strtoupper($linha['curso'])],
                    'ano' => (int) $linha['ano'],
                ]);

                $criados[] = $user;
            }

            return $criados;
        });

        // só depois de as contas estarem gravadas
        foreach ($criados as $user) {
            EnviarConvite::dispatch($user);
        }

        return count($criados);
    }

    /**
     * @param  list<string>  $celulas
     */
    private function eCabecalho(array $celulas): bool
    {
        $primeira = Str::lower(Str::ascii($celulas[0] ?? ''));

        return in_array($primeira, ['numero', 'n', 'n.o', 'no', 'num'], true)
            || in_array('email', array_map(fn ($c) => Str::lower($c), $celulas), true);
    }

    /**
     * @return Collection<string, int> id do curso pela sigla em maiúsculas
     */
    private function cursosPorSigla(): Collection
    {
        return Curso::whereNotNull('sigla')
            ->get(['id', 'sigla'])
            ->mapWithKeys(fn (Curso $curso) => [mb_strtoupper($curso->sigla) => $curso->id]);
    }

    /**
     * Os valores que já existem na tabela, em minúsculas (os índices únicos são sobre lower(coluna)).
     *
     * @param  Builder<Model>  $query
     * @param  literal-string  $coluna
     * @param  Collection<int, string>  $valores
     * @return Collection<int, string>
     */
    private function existentes($query, string $coluna, Collection $valores): Collection
    {
        if ($valores->isEmpty()) {
            return collect();
        }

        return $valores->chunk(500)->flatMap(fn (Collection $parte) => $query->clone()
            ->whereRaw('lower('.$coluna.') in ('.implode(',', array_fill(0, $parte->count(), '?')).')', $parte->values()->all())
            ->pluck($coluna)
            ->map(fn ($valor) => mb_strtolower($valor)));
    }
}
