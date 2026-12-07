<?php

namespace App\Http\Controllers\Coordenacao;

use App\Http\Controllers\Controller;
use App\Models\Empresa;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmpresaValidacaoController extends Controller
{
    private const ESTADOS = ['pendente', 'aprovada', 'rejeitada'];

    // lista as empresas de um separador (por aprovar, aprovadas ou rejeitadas), com o responsável
    public function index(Request $request): Response
    {
        $estado = in_array($request->query('estado'), self::ESTADOS, true)
            ? $request->query('estado')
            : 'pendente';

        $empresas = Empresa::with(['responsavel.user:id,nome', 'validador:id,nome'])
            ->where('estado_validacao', $estado)
            // por aprovar: as mais antigas primeiro, as validadas: as mais recentes primeiro
            ->when(
                $estado === 'pendente',
                fn ($query) => $query->orderBy('user_id'),
                fn ($query) => $query->orderByDesc('data_validacao'),
            )
            ->get()
            ->append('reenviada');

        $totais = Empresa::selectRaw('estado_validacao, count(*) as total')
            ->groupBy('estado_validacao')
            ->pluck('total', 'estado_validacao');

        return Inertia::render('coordenacao/empresas', [
            'estado' => $estado,
            'empresas' => $empresas,
            'totais' => [
                'pendente' => (int) ($totais['pendente'] ?? 0),
                'aprovada' => (int) ($totais['aprovada'] ?? 0),
                'rejeitada' => (int) ($totais['rejeitada'] ?? 0),
            ],
        ]);
    }

    public function aprovar(Request $request, Empresa $empresa): RedirectResponse
    {
        if ($empresa->estado_validacao !== 'pendente') {
            return $this->jaValidada($empresa);
        }

        $empresa->aprovar($request->user());

        return back();
    }

    public function rejeitar(Request $request, Empresa $empresa): RedirectResponse
    {
        if ($empresa->estado_validacao !== 'pendente') {
            return $this->jaValidada($empresa);
        }

        $validated = $request->validate([
            'justificacao' => ['required', 'string'],
            'reenvio_permitido' => ['required', 'boolean'],
        ]);

        $empresa->rejeitar(
            $request->user(),
            $validated['justificacao'],
            (bool) $validated['reenvio_permitido'],
        );

        return back();
    }

    // só as rejeições definitivas se reabrem, as outras voltam quando a empresa corrige os dados
    public function reabrir(Empresa $empresa): RedirectResponse
    {
        if ($empresa->estado_validacao !== 'rejeitada' || $empresa->reenvio_permitido) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => "A validação da empresa {$empresa->nome} não pode ser reaberta.",
            ]);

            return back();
        }

        $empresa->reabrirValidacao();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "A empresa {$empresa->nome} voltou a «Por aprovar».",
        ]);

        return back();
    }

    // um clique duplo ou uma página desatualizada não podem voltar a validar a empresa nem reenviar os emails
    private function jaValidada(Empresa $empresa): RedirectResponse
    {
        Inertia::flash('toast', [
            'type' => 'error',
            'message' => "A empresa {$empresa->nome} já foi {$empresa->estado_validacao}.",
        ]);

        return back();
    }
}
