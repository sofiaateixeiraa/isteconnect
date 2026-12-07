<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Enviado à conta da empresa quando a coordenação rejeita o registo,
 * com o motivo indicado (RF13).
 */
class EmpresaRejeitada extends Notification
{
    public function __construct(
        public string $justificacao,
        public bool $reenvioPermitido = true,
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
        $mail = (new MailMessage)
            ->subject('Registo da empresa rejeitado')
            ->greeting("Olá {$notifiable->nome},")
            ->line('O registo da tua empresa foi rejeitado pela coordenação pelo seguinte motivo:')
            ->line($this->justificacao);

        $mail->line($this->reenvioPermitido
            ? 'Podes corrigir os dados na plataforma e voltar a pedir a validação.'
            : 'Esta rejeição é definitiva.');

        return $mail->line('Se tiveres dúvidas, contacta a coordenação de estágios do ISTEC.');
    }
}
