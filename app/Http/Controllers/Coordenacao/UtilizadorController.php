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
use Illuminate\Validation\ValidationException;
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
                'curso_id' => $user->aluno?->curso_id,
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

    // o tipo não muda, só os dados; num professor pode-se dar ou tirar a coordenação
    public function update(UtilizadorRequest $request, User $utilizador): RedirectResponse
    {
        $this->garantirGerivel($utilizador);

        $dados = $request->validated();
        $tirarCoordenacao = $dados['tipo'] === 'professor'
            && ! ($dados['coordenacao'] ?? false)
            && $utilizador->temRole('coordenacao');

        // quem tira a coordenação a si próprio deixava de conseguir voltar a esta página
        if ($tirarCoordenacao && $utilizador->is($request->user())) {
            throw ValidationException::withMessages([
                'coordenacao' => 'Não podes tirar a coordenação à tua própria conta.',
            ]);
        }

        DB::transaction(function () use ($dados, $utilizador): void {
            $utilizador->forceFill([
                'nome' => $dados['nome'],
                'email' => $dados['email'],
            ]);

            if ($dados['tipo'] === 'professor') {
                $roles = array_values(array_diff($utilizador->roles, ['coordenacao']));

                if ($dados['coordenacao'] ?? false) {
                    $roles[] = 'coordenacao';
                }

                $utilizador->roles = $roles;
                $utilizador->professor()->updateOrCreate([], ['departamento' => $dados['departamento'] ?? null]);
            }

            if ($dados['tipo'] === 'aluno') {
                $utilizador->aluno()->update([
                    'numero' => $dados['numero'],
                    'curso_id' => $dados['curso_id'],
                    'ano' => $dados['ano'],
                ]);
            }

            if ($dados['tipo'] === 'monitor') {
                $utilizador->monitor()->update(['cargo' => $dados['cargo'] ?? null]);
            }

            $utilizador->save();
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => "Conta de {$utilizador->nome} atualizada."]);

        return back();
    }

    // só para quem ainda não definiu a palavra-passe; o link anterior deixa de funcionar
    public function reenviarConvite(User $utilizador): RedirectResponse
    {
        $this->garantirGerivel($utilizador);

        if (! $utilizador->estaAtivo() || $utilizador->hasVerifiedEmail()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => "Não há convite pendente para {$utilizador->nome}.",
            ]);

            return back();
        }

        $utilizador->enviarConvite();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Convite reenviado para {$utilizador->email}."]);

        return back();
    }

    // os utilizadores nunca se apagam: a conta fica desativada e pode voltar a ser ativada
    public function desativar(Request $request, User $utilizador): RedirectResponse
    {
        $this->garantirGerivel($utilizador);

        if ($utilizador->is($request->user())) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Não podes desativar a tua própria conta.']);

            return back();
        }

        if ($utilizador->estaAtivo()) {
            $utilizador->forceFill([
                'desativado_em' => now(),
                // o "lembrar-me" deixa de valer
                'remember_token' => Str::random(60),
            ])->save();

            // o login já recusa contas desativadas; isto fecha as sessões que estavam abertas
            DB::table(config('session.table', 'sessions'))->where('user_id', $utilizador->id)->delete();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => "A conta de {$utilizador->nome} foi desativada."]);

        return back();
    }

    public function reativar(User $utilizador): RedirectResponse
    {
        $this->garantirGerivel($utilizador);

        $utilizador->forceFill(['desativado_em' => null])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => "A conta de {$utilizador->nome} foi reativada."]);

        return back();
    }

    // as contas das empresas gerem-se na página das empresas
    private function garantirGerivel(User $utilizador): void
    {
        abort_if($utilizador->temRole('empresa'), 404);
    }
}
