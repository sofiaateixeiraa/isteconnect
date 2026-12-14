<?php

namespace App\Http\Controllers\Coordenacao;

use App\Http\Controllers\Controller;
use App\Http\Requests\Coordenacao\UtilizadorRequest;
use App\Models\Curso;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class UtilizadorController extends Controller
{
    // as contas das empresas ficam de fora, têm a sua própria página
    private const TIPOS = ['aluno', 'professor', 'coordenacao', 'monitor'];

    // lista os utilizadores de um separador, com os dados próprios de cada tipo
    public function index(Request $request): Response
    {
        $tipo = in_array($request->query('tipo'), self::TIPOS, true)
            ? $request->query('tipo')
            : 'aluno';

        $relacoes = match ($tipo) {
            'aluno' => ['aluno.curso:id,nome'],
            'monitor' => ['monitor.empresa:user_id,nome'],
            default => ['professor'],
        };

        $utilizadores = User::with($relacoes)
            ->whereJsonContains('roles', $tipo)
            ->orderBy('nome')
            ->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'nome' => $user->nome,
                'email' => $user->email,
                'roles' => $user->roles,
                'desativado_em' => $user->desativado_em,
                // o email só fica verificado quando a pessoa define a palavra-passe pelo link
                'convite_pendente' => $user->email_verified_at === null,
                'numero' => $user->aluno?->numero,
                'curso' => $user->aluno?->curso?->nome,
                'ano' => $user->aluno?->ano,
                'departamento' => $user->professor?->departamento,
                'empresa' => $user->monitor?->empresa?->nome,
                'cargo' => $user->monitor?->cargo,
            ]);

        $totais = collect(self::TIPOS)->mapWithKeys(fn (string $t) => [
            $t => User::whereJsonContains('roles', $t)->count(),
        ]);

        return Inertia::render('coordenacao/utilizadores', [
            'tipo' => $tipo,
            'utilizadores' => $utilizadores,
            'totais' => $totais,
            'cursos' => Curso::orderBy('nome')->get(['id', 'nome']),
        ]);
    }

    // cria a conta com uma palavra-passe aleatória e envia o convite para a pessoa definir a sua
    public function store(UtilizadorRequest $request): RedirectResponse
    {
        $dados = $request->validated();

        $user = DB::transaction(function () use ($dados): User {
            $roles = match ($dados['tipo']) {
                'aluno' => ['aluno'],
                'professor' => ($dados['coordenacao'] ?? false) ? ['professor', 'coordenacao'] : ['professor'],
                'coordenacao' => ['coordenacao'],
            };

            $user = new User;
            $user->forceFill([
                'nome' => $dados['nome'],
                'email' => $dados['email'],
                'password' => Str::password(32),
                'roles' => $roles,
            ])->save();

            if ($dados['tipo'] === 'aluno') {
                $user->aluno()->create([
                    'numero' => $dados['numero'],
                    'curso_id' => $dados['curso_id'],
                    'ano' => $dados['ano'],
                ]);
            }

            if ($dados['tipo'] === 'professor') {
                $user->professor()->create(['departamento' => $dados['departamento'] ?? null]);
            }

            return $user;
        });

        // só depois de a conta estar gravada, para não ir um convite de uma conta que não existe
        $user->enviarConvite();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Conta de {$user->nome} criada. O convite foi enviado para {$user->email}.",
        ]);

        return to_route('coordenacao.utilizadores.index', ['tipo' => $dados['tipo']]);
    }
}
