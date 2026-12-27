<?php

namespace App\Http\Controllers\Empresa;

use App\Http\Controllers\Controller;
use App\Http\Requests\Empresa\ReenvioRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ValidacaoController extends Controller
{
    /**
     * Estado da validação da empresa (E-1, E-1b e E-1c), a única página
     * a que a empresa tem acesso enquanto não for aprovada.
     */
    public function show(Request $request): Response|RedirectResponse
    {
        $empresa = $request->user()->empresaPorValidar();

        if (! $empresa) {
            return to_route('dashboard');
        }

        $empresa->loadMissing(['user:id,created_at', 'responsavel.user:id,nome,email']);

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
                'data_registo' => $empresa->user?->created_at?->toIso8601String(),
                'data_validacao' => $empresa->data_validacao?->toIso8601String(),
                'responsavel' => $empresa->responsavel?->user?->only(['nome', 'email']),
            ],
        ]);
    }

    /**
     * Guarda os dados corrigidos (E-1b) e volta a pedir a validação.
     */
    public function reenviar(ReenvioRequest $request): RedirectResponse
    {
        $empresa = $request->user()->empresa;

        // uma rejeição definitiva não se reenvia, nem uma página desatualizada pode reenviar outra vez
        if (! $empresa?->podeReenviar()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'O registo da empresa não pode ser reenviado.',
            ]);

            return to_route('empresa.validacao');
        }

        $empresa->reenviar($request->validated());

        return to_route('empresa.validacao');
    }
}
