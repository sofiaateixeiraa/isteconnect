<?php

namespace App\Http\Controllers\Coordenacao;

use App\Actions\Coordenacao\ImportarAlunos;
use App\Http\Controllers\Controller;
use App\Models\Curso;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Primeiro envia-se o ficheiro e vê-se a verificação de cada linha;
 * só depois se importa. Entre os dois passos as linhas ficam na sessão.
 */
class ImportacaoAlunosController extends Controller
{
    private const SESSAO = 'importacao_alunos';

    public function __construct(
        private ImportarAlunos $importar,
    ) {}

    public function index(Request $request): Response
    {
        $importacao = $request->session()->get(self::SESSAO);

        return Inertia::render('coordenacao/importar-alunos', [
            'ficheiro' => $importacao['ficheiro'] ?? null,
            // verifica-se sempre de novo: entretanto podem ter sido criadas contas ou cursos
            'linhas' => $importacao ? $this->importar->verificar($importacao['linhas']) : [],
            'siglas' => Curso::whereNotNull('sigla')->orderBy('sigla')->pluck('sigla'),
            'maxLinhas' => ImportarAlunos::MAX_LINHAS,
        ]);
    }

    public function verificar(Request $request): RedirectResponse
    {
        $request->validate([
            'ficheiro' => ['required', 'file', 'max:1024', 'extensions:csv,txt'],
        ], [
            'ficheiro.required' => 'Escolhe um ficheiro CSV.',
            'ficheiro.max' => 'O ficheiro não pode ter mais de 1 MB.',
            'ficheiro.extensions' => 'O ficheiro tem de ser .csv.',
        ]);

        $linhas = $this->importar->ler($request->file('ficheiro'));

        if ($linhas === []) {
            throw ValidationException::withMessages(['ficheiro' => 'O ficheiro não tem nenhum aluno.']);
        }

        if (count($linhas) > ImportarAlunos::MAX_LINHAS) {
            throw ValidationException::withMessages([
                'ficheiro' => 'O ficheiro tem '.count($linhas).' alunos. Importa no máximo '.ImportarAlunos::MAX_LINHAS.' de cada vez.',
            ]);
        }

        $request->session()->put(self::SESSAO, [
            'ficheiro' => $request->file('ficheiro')->getClientOriginalName(),
            'linhas' => $linhas,
        ]);

        return to_route('coordenacao.utilizadores.importar.index');
    }

    // importa só as linhas sem erros; as outras ficam de fora
    public function importar(Request $request): RedirectResponse
    {
        $importacao = $request->session()->get(self::SESSAO);

        if (! $importacao) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Não há nenhum ficheiro para importar.']);

            return to_route('coordenacao.utilizadores.importar.index');
        }

        $criados = $this->importar->importar($importacao['linhas']);
        $request->session()->forget(self::SESSAO);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $criados === 1
                ? '1 aluno importado. O convite vai ser enviado por email.'
                : "{$criados} alunos importados. Os convites vão ser enviados por email.",
        ]);

        return to_route('coordenacao.utilizadores.index', ['tipo' => 'aluno']);
    }

    // volta ao início para escolher outro ficheiro
    public function limpar(Request $request): RedirectResponse
    {
        $request->session()->forget(self::SESSAO);

        return to_route('coordenacao.utilizadores.importar.index');
    }
}
