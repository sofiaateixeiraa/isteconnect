<?php

use App\Http\Controllers\Coordenacao\AreaController;
use App\Http\Controllers\Coordenacao\CursoAreaController;
use App\Http\Controllers\Coordenacao\CursoController;
use App\Http\Controllers\Coordenacao\DashboardController;
use App\Http\Controllers\Coordenacao\EmpresaValidacaoController;
use App\Http\Controllers\Coordenacao\ImportacaoAlunosController;
use App\Http\Controllers\Coordenacao\UtilizadorController;
use App\Http\Controllers\Empresa\DashboardController as EmpresaDashboardController;
use App\Http\Controllers\Empresa\OfertaController;
use App\Http\Controllers\Empresa\ValidacaoController;
use App\Http\Controllers\PerfilController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // a coordenação tem o seu próprio dashboard, a não ser que quem também é professor tenha mudado para o perfil de professor
    Route::get('dashboard', function (Request $request) {
        $user = $request->user();
        $escolheuProfessor = PerfilController::temOsDoisPerfis($user)
            && $request->session()->get('perfil') === 'professor';

        if ($user?->temRole('coordenacao') && ! $escolheuProfessor) {
            return to_route('coordenacao.dashboard');
        }

        // e a empresa também
        if ($user?->temRole('empresa')) {
            return to_route('empresa.dashboard');
        }

        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::put('perfil', [PerfilController::class, 'update'])->name('perfil.update');
});

Route::middleware(['auth', 'verified', 'role:coordenacao'])
    ->prefix('coordenacao')
    ->name('coordenacao.')
    ->group(function () {
        Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
        Route::get('empresas', [EmpresaValidacaoController::class, 'index'])->name('empresas.index');
        Route::post('empresas/{empresa}/aprovar', [EmpresaValidacaoController::class, 'aprovar'])->name('empresas.aprovar');
        Route::post('empresas/{empresa}/rejeitar', [EmpresaValidacaoController::class, 'rejeitar'])->name('empresas.rejeitar');
        Route::post('empresas/{empresa}/reabrir', [EmpresaValidacaoController::class, 'reabrir'])->name('empresas.reabrir');

        Route::get('cursos-areas', [CursoAreaController::class, 'index'])->name('cursos-areas.index');
        Route::resource('cursos', CursoController::class)->only(['store', 'update', 'destroy']);
        Route::resource('areas', AreaController::class)->only(['store', 'update', 'destroy']);

        Route::get('utilizadores', [UtilizadorController::class, 'index'])->name('utilizadores.index');
        Route::post('utilizadores', [UtilizadorController::class, 'store'])->name('utilizadores.store');

        // antes de utilizadores/{utilizador}, para "importar" não ser lido como um utilizador
        Route::get('utilizadores/importar', [ImportacaoAlunosController::class, 'index'])->name('utilizadores.importar.index');
        Route::post('utilizadores/importar/verificar', [ImportacaoAlunosController::class, 'verificar'])->name('utilizadores.importar.verificar');
        Route::post('utilizadores/importar', [ImportacaoAlunosController::class, 'importar'])->name('utilizadores.importar.store');
        Route::delete('utilizadores/importar', [ImportacaoAlunosController::class, 'limpar'])->name('utilizadores.importar.destroy');

        Route::put('utilizadores/{utilizador}', [UtilizadorController::class, 'update'])->name('utilizadores.update');
        Route::post('utilizadores/{utilizador}/reenviar-convite', [UtilizadorController::class, 'reenviarConvite'])->name('utilizadores.reenviar-convite');
        Route::post('utilizadores/{utilizador}/desativar', [UtilizadorController::class, 'desativar'])->name('utilizadores.desativar');
        Route::post('utilizadores/{utilizador}/reativar', [UtilizadorController::class, 'reativar'])->name('utilizadores.reativar');
    });

// sem 'verified': a empresa só recebe o email de verificação depois de ser aprovada
Route::middleware(['auth', 'role:empresa'])
    ->prefix('empresa')
    ->name('empresa.')
    ->group(function () {
        Route::get('validacao', [ValidacaoController::class, 'show'])->name('validacao');
        Route::post('validacao/reenviar', [ValidacaoController::class, 'reenviar'])->name('reenviar');
    });

// a empresa já aprovada (as outras ficam na página da validação, ver RestringirEmpresaPorValidar)
Route::middleware(['auth', 'verified', 'role:empresa'])
    ->prefix('empresa')
    ->name('empresa.')
    ->group(function () {
        Route::get('/', [EmpresaDashboardController::class, 'index'])->name('dashboard');

        Route::get('ofertas', [OfertaController::class, 'index'])->name('ofertas.index');
        Route::get('ofertas/criar', [OfertaController::class, 'create'])->name('ofertas.create');
        Route::post('ofertas', [OfertaController::class, 'store'])->name('ofertas.store');
        Route::get('ofertas/{oferta}/editar', [OfertaController::class, 'edit'])->name('ofertas.edit');
        Route::put('ofertas/{oferta}', [OfertaController::class, 'update'])->name('ofertas.update');
        Route::delete('ofertas/{oferta}', [OfertaController::class, 'destroy'])->name('ofertas.destroy');
        Route::post('ofertas/{oferta}/publicar', [OfertaController::class, 'publicar'])->name('ofertas.publicar');
        Route::post('ofertas/{oferta}/encerrar', [OfertaController::class, 'encerrar'])->name('ofertas.encerrar');
    });

require __DIR__.'/settings.php';
