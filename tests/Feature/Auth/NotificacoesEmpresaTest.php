<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Notifications\DefinirPalavraPasse;
use App\Notifications\EmpresaAprovada;
use App\Notifications\EmpresaRejeitada;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotificacoesEmpresaTest extends TestCase
{
    use RefreshDatabase;

    public function test_email_de_aprovacao_leva_ao_login()
    {
        $conta = User::factory()->make(['nome' => 'Tecnoporto, Lda.']);

        $mail = (new EmpresaAprovada)->toMail($conta);

        $this->assertSame('Registo da empresa aprovado', $mail->subject);
        $this->assertSame('Olá Tecnoporto, Lda.,', $mail->greeting);
        $this->assertSame(route('login'), $mail->actionUrl);
    }

    public function test_email_de_rejeicao_inclui_o_motivo()
    {
        $conta = User::factory()->make(['nome' => 'Tecnoporto, Lda.']);

        $mail = (new EmpresaRejeitada('NIF inválido.'))->toMail($conta);

        $this->assertSame('Registo da empresa rejeitado', $mail->subject);
        $this->assertSame('Olá Tecnoporto, Lda.,', $mail->greeting);
        $this->assertContains('NIF inválido.', $mail->introLines);
        $this->assertContains('Podes corrigir os dados na plataforma e voltar a pedir a validação.', $mail->introLines);
    }

    public function test_email_de_rejeicao_definitiva_nao_convida_a_corrigir()
    {
        $conta = User::factory()->make();

        $mail = (new EmpresaRejeitada('Fora do âmbito.', reenvioPermitido: false))->toMail($conta);

        $this->assertContains('Esta rejeição é definitiva.', $mail->introLines);
        $this->assertNotContains('Podes corrigir os dados na plataforma e voltar a pedir a validação.', $mail->introLines);
    }

    public function test_email_para_definir_palavra_passe_leva_o_link_certo()
    {
        $responsavel = User::factory()->make(['nome' => 'Ana Silva', 'email' => 'ana.silva@tecnoporto.pt']);

        $mail = (new DefinirPalavraPasse('token-de-teste', 'Tecnoporto, Lda.'))->toMail($responsavel);

        $this->assertSame('Define a tua palavra-passe', $mail->subject);
        $this->assertSame(
            route('password.reset', ['token' => 'token-de-teste', 'email' => 'ana.silva@tecnoporto.pt', 'convite' => 1]),
            $mail->actionUrl,
        );
        $this->assertContains('A empresa Tecnoporto, Lda. foi aprovada pela coordenação e és o monitor responsável.', $mail->introLines);
    }
}
