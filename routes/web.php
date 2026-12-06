    <?php

    use App\Http\Controllers\Coordenacao\EmpresaValidacaoController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware(['auth', 'verified', 'role:coordenacao'])
    ->prefix('coordenacao')
    ->name('coordenacao.')
    ->group(function () {
        Route::get('empresas', [EmpresaValidacaoController::class, 'index'])->name('empresas.index');
        Route::post('empresas/{empresa}/aprovar', [EmpresaValidacaoController::class, 'aprovar'])->name('empresas.aprovar');
        Route::post('empresas/{empresa}/rejeitar', [EmpresaValidacaoController::class, 'rejeitar'])->name('empresas.rejeitar');
    });

require __DIR__.'/settings.php';
