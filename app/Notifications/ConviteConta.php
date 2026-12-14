<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Enviado quando a coordenação cria uma conta, para o utilizador
 * definir a palavra-passe e entrar pela primeira vez.
 */
class ConviteConta extends Notification
{
    public function __construct(
        public string $token,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        // a mesma página da recuperação, com o texto do convite
        $url = route('password.reset', [
            'token' => $this->token,
            'email' => $notifiable->getEmailForPasswordReset(),
            'convite' => 1,
        ]);

        $minutos = config('auth.passwords.'.config('auth.defaults.passwords').'.expire');

        return (new MailMessage)
            ->subject('Convite para o ISTEConnect')
            ->greeting("Olá {$notifiable->nome},")
            ->line('A coordenação criou a tua conta no ISTEConnect, o portal de estágios do ISTEC.')
            ->line('Para entrares na plataforma, define a tua palavra-passe.')
            ->action('Definir palavra-passe', $url)
            ->line("Este link expira em {$minutos} minutos. Depois disso, usa a opção \"Recuperar palavra-passe\" na página de login.");
    }
}
