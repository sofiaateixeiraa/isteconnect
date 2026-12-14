<?php

namespace App\Http\Controllers\Coordenacao;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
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
        ]);
    }
}
