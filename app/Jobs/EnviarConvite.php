<?php

namespace App\Jobs;

use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Convite enviado pela fila, usado na importação de alunos
 * (com muitos alunos, gerar os tokens e enviar os emails no pedido demorava demasiado).
 */
class EnviarConvite implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public User $user,
    ) {}

    public function handle(): void
    {
        // entretanto a conta pode ter sido desativada ou a pessoa já ter definido a palavra-passe
        if (! $this->user->estaAtivo() || $this->user->hasVerifiedEmail()) {
            return;
        }

        $this->user->enviarConvite();
    }
}
