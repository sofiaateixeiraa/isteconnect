<?php

namespace App\Http\Controllers\Coordenacao;

use App\Http\Controllers\Controller;
use App\Http\Requests\Coordenacao\AreaRequest;
use App\Models\Area;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class AreaController extends Controller
{
    public function store(AreaRequest $request): RedirectResponse
    {
        $area = Area::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Área {$area->nome} criada."]);

        return back();
    }

    public function update(AreaRequest $request, Area $area): RedirectResponse
    {
        $area->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Área {$area->nome} atualizada."]);

        return back();
    }

    // uma área com ofertas não se apaga (a chave estrangeira também não deixava)
    public function destroy(Area $area): RedirectResponse
    {
        $area->loadCount('ofertas');

        if ($area->ofertas_count > 0) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => "A área {$area->nome} não pode ser apagada: tem {$area->ofertas_count} oferta(s).",
            ]);

            return back();
        }

        $area->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Área {$area->nome} apagada."]);

        return back();
    }
}
