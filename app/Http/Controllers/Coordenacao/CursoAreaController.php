<?php

namespace App\Http\Controllers\Coordenacao;

use App\Http\Controllers\Controller;
use App\Models\Area;
use App\Models\Curso;
use Inertia\Inertia;
use Inertia\Response;

class CursoAreaController extends Controller
{
    // cursos (com alunos e ofertas) e áreas (com ofertas) na mesma página
    public function index(): Response
    {
        return Inertia::render('coordenacao/cursos-areas', [
            'cursos' => Curso::withCount(['alunos', 'ofertas'])->orderBy('nome')->get(),
            'areas' => Area::withCount('ofertas')->orderBy('nome')->get(),
        ]);
    }
}
