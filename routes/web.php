<?php

use App\Http\Controllers\Coordenacao\DashboardController;
use App\Http\Controllers\Coordenacao\EmpresaValidacaoController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // a coordenação tem o seu próprio dashboard
    Route::get('dashboard', function (Request $request) {
        if ($request->user()?->temRole('coordenacao')) {
            return to_route('coordenacao.dashboard');
        }

        return Inertia::render('dashboard');
    })->name('dashboard');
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
    });

require __DIR__.'/settings.php';
