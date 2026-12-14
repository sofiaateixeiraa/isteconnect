<?php

namespace App\Http\Controllers\Empresa;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ValidacaoController extends Controller
{
    /**
     * Estado da validação da empresa (E-1b e E-1c), a única página
     * a que a empresa tem acesso enquanto não for aprovada.
     */
    public function show(Request $request): Response|RedirectResponse
    {
        $empresa = $request->user()->empresaPorValidar();

        if (! $empresa) {
            return to_route('dashboard');
        }

        $empresa->loadMissing('responsavel.user:id,nome,email');

        return Inertia::render('empresa/validacao', [
            'empresa' => [
                'nome' => $empresa->nome,
                'nif' => $empresa->nif,
                'morada' => $empresa->morada,
                'telefone' => $empresa->telefone,
                'area_atividade' => $empresa->area_atividade,
                'estado_validacao' => $empresa->estado_validacao,
                'justificacao_rejeicao' => $empresa->justificacao_rejeicao,
                'reenvio_permitido' => $empresa->reenvio_permitido,
                'data_validacao' => $empresa->data_validacao?->toIso8601String(),
                'responsavel' => $empresa->responsavel?->user?->only(['nome', 'email']),
            ],
        ]);
    }
}
