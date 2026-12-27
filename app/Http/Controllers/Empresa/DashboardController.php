<?php

namespace App\Http\Controllers\Empresa;

use App\Http\Controllers\Controller;
use App\Models\Candidatura;
use App\Models\Estagio;
use App\Models\Oferta;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    // página inicial da empresa aprovada: totais, o que está à espera dela e as últimas ofertas (E0)
    public function index(Request $request): Response
    {
        $empresa = $request->user()->empresa;
        $daEmpresa = fn ($query) => $query->where('empresa_id', $empresa->user_id);

        $porAnalisar = Candidatura::whereHas('oferta', $daEmpresa)->whereIn('estado', ['submetida', 'em_analise']);

        // aceites pela empresa e ainda dentro do prazo de resposta do aluno
        $aEsperaDoAluno = Candidatura::whereHas('oferta', $daEmpresa)
            ->where('estado', 'aceite_empresa')
            ->where('prazo_resposta', '>=', now());

        $relacoes = ['aluno.user:id,nome', 'oferta:id,titulo'];

        return Inertia::render('empresa/dashboard', [
            'empresa' => $empresa->nome,
            'totais' => [
                'monitoresAtivos' => $empresa->monitoresAtivos()->count(),
                'ofertasPublicadas' => $empresa->ofertas()->where('estado', 'publicada')->count(),
                'candidaturasPorAnalisar' => $porAnalisar->count(),
                'estagiariosEmCurso' => Estagio::whereHas('candidatura.oferta', $daEmpresa)->where('estado', 'em_curso')->count(),
            ],
            'candidaturas' => $porAnalisar->with($relacoes)->oldest('data_candidatura')->limit(3)->get()
                ->concat($aEsperaDoAluno->with($relacoes)->oldest('prazo_resposta')->limit(3)->get())
                ->map(fn (Candidatura $candidatura) => [
                    'id' => $candidatura->id,
                    'aluno' => $candidatura->aluno?->user?->nome,
                    'oferta' => $candidatura->oferta?->titulo,
                    'estado' => $candidatura->estado,
                    'data_candidatura' => $candidatura->data_candidatura,
                    'data_aceitacao_empresa' => $candidatura->data_aceitacao_empresa,
                    'prazo_resposta' => $candidatura->prazo_resposta,
                ]),
            'rascunhos' => $empresa->ofertas()->where('estado', 'rascunho')->oldest('id')->limit(3)->get()
                ->map(fn (Oferta $oferta) => [
                    'id' => $oferta->id,
                    'titulo' => $oferta->titulo,
                    'created_at' => $oferta->created_at,
                    'proposta_monitor' => $oferta->propostaPorMonitor(),
                ]),
            'ofertas' => $empresa->ofertas()
                ->with('monitor.user:id,nome')
                ->withCount('candidaturas')
                ->latest('id')
                ->limit(5)
                ->get()
                ->map(fn (Oferta $oferta) => [
                    'id' => $oferta->id,
                    'titulo' => $oferta->titulo,
                    'estado' => $oferta->estado,
                    'monitor' => $oferta->monitor?->user?->nome,
                    'candidaturas' => $oferta->candidaturas_count,
                ]),
        ]);
    }
}
