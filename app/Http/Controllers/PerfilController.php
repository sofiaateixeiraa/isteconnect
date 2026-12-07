<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

// troca entre a área da coordenação e a de professor, para quem tem os dois roles
class PerfilController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        abort_unless(self::temOsDoisPerfis($request->user()), 403);

        $validated = $request->validate([
            'perfil' => ['required', 'in:coordenacao,professor'],
        ]);

        // o /dashboard usa esta escolha para saber para que área mandar a pessoa
        $request->session()->put('perfil', $validated['perfil']);

        return $validated['perfil'] === 'coordenacao'
            ? to_route('coordenacao.dashboard')
            : to_route('dashboard');
    }

    public static function temOsDoisPerfis(?User $user): bool
    {
        return $user !== null
            && $user->temRole('coordenacao')
            && $user->temRole('professor');
    }
}
