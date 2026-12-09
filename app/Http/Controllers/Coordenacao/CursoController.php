<?php

namespace App\Http\Controllers\Coordenacao;

use App\Http\Controllers\Controller;
use App\Http\Requests\Coordenacao\CursoRequest;
use App\Models\Curso;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class CursoController extends Controller
{
    public function store(CursoRequest $request): RedirectResponse
    {
        $curso = Curso::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Curso {$curso->nome} criado."]);

        return back();
    }

    public function update(CursoRequest $request, Curso $curso): RedirectResponse
    {
        $curso->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Curso {$curso->nome} atualizado."]);

        return back();
    }

    // um curso com alunos ou ofertas não se apaga (as chaves estrangeiras também não deixavam)
    public function destroy(Curso $curso): RedirectResponse
    {
        $curso->loadCount(['alunos', 'ofertas']);

        if ($curso->alunos_count > 0 || $curso->ofertas_count > 0) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => "O curso {$curso->nome} não pode ser apagado: tem {$curso->alunos_count} aluno(s) e {$curso->ofertas_count} oferta(s).",
            ]);

            return back();
        }

        $curso->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Curso {$curso->nome} apagado."]);

        return back();
    }
}
