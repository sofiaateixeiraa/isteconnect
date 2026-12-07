<?php

namespace App\Http\Controllers\Coordenacao;

use App\Http\Controllers\Controller;
use App\Models\Candidatura;
use App\Models\Empresa;
use App\Models\Estagio;
use App\Models\Oferta;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    // página inicial da coordenação: totais, empresas à espera e últimas validações
    public function index(): Response
    {
        $pendentes = Empresa::with('user:id,created_at')
            ->where('estado_validacao', 'pendente')
            ->orderBy('user_id')
            ->limit(5)
            ->get(['user_id', 'nome', 'area_atividade']);

        $validadas = Empresa::whereIn('estado_validacao', ['aprovada', 'rejeitada'])
            ->whereNotNull('data_validacao')
            ->latest('data_validacao')
            ->limit(5)
            ->get(['user_id', 'nome', 'estado_validacao', 'justificacao_rejeicao', 'data_validacao']);

        return Inertia::render('coordenacao/dashboard', [
            'totais' => [
                'empresasPendentes' => Empresa::where('estado_validacao', 'pendente')->count(),
                'ofertasPublicadas' => Oferta::where('estado', 'publicada')->count(),
                'candidaturas' => Candidatura::count(),
                'colocacoes' => Estagio::count(),
            ],
            'pendentes' => $pendentes,
            'atividade' => $validadas,
        ]);
    }
}
