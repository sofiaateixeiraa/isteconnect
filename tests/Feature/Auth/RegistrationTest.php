<?php

namespace Tests\Feature\Auth;

use App\Models\Empresa;
use App\Models\User;
use App\Notifications\DefinirPalavraPasse;
use App\Notifications\EmpresaAprovada;
use App\Notifications\EmpresaRejeitada;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, string>
     */
    private function dados(array $alteracoes = []): array
    {
        return array_merge([
            'empresa_nome' => 'Tecnoporto, Lda.',
            'nif' => '500 000 042',
            'morada' => 'Rua de Exemplo 123, Porto',
            'area_atividade' => 'Desenvolvimento de software',
            'email' => 'Geral@Tecnoporto.pt',
            'password' => 'password',
            'password_confirmation' => 'password',
            'responsavel_nome' => 'Ana Silva',
            'responsavel_email' => 'Ana.Silva@Tecnoporto.pt',
        ], $alteracoes);
    }

    /**
     * Regista a empresa e devolve [conta da empresa, monitor responsável].
     *
     * @return array{0: User, 1: User}
     */
    private function registar(): array
    {
        $this->post(route('register.store'), $this->dados());

        return [
            User::where('email', 'geral@tecnoporto.pt')->firstOrFail(),
            User::where('email', 'ana.silva@tecnoporto.pt')->firstOrFail(),
        ];
    }

    private function coordenacao(): User
    {
        return User::factory()->comRoles('professor', 'coordenacao')->create();
    }

    private function entrar(string $email, string $password = 'password'): TestResponse
    {
        return $this->post(route('login.store'), ['email' => $email, 'password' => $password]);
    }

    public function test_registration_screen_can_be_rendered()
    {
        $this->get(route('register'))->assertOk();
    }

    public function test_registration_creates_the_empresa_and_the_responsible_monitor()
    {
        Notification::fake();

        $response = $this->post(route('register.store'), $this->dados());

        $response->assertRedirect(route('login'));
        $response->assertSessionHas('status');
        $this->assertGuest();

        [$conta, $responsavel] = [
            User::where('email', 'geral@tecnoporto.pt')->firstOrFail(),
            User::where('email', 'ana.silva@tecnoporto.pt')->firstOrFail(),
        ];

        $this->assertSame('Tecnoporto, Lda.', $conta->nome);
        $this->assertSame(['empresa'], $conta->roles);
        $this->assertSame('Ana Silva', $responsavel->nome);
        $this->assertSame(['monitor'], $responsavel->roles);

        $empresa = Empresa::findOrFail($conta->id);
        $this->assertSame('500000042', $empresa->nif);
        $this->assertSame('Desenvolvimento de software', $empresa->area_atividade);
        $this->assertSame('pendente', $empresa->estado_validacao);
        $this->assertSame($responsavel->id, $empresa->responsavel_id);
        $this->assertSame($conta->id, $responsavel->monitor->empresa_id);
        $this->assertNull($responsavel->desativado_em);

        // ninguém recebe emails enquanto a empresa não for aprovada
        Notification::assertNothingSent();
    }

    public function test_pending_empresa_cannot_log_in()
    {
        $this->registar();

        $this->entrar('geral@tecnoporto.pt')->assertSessionHasErrors([
            'email' => 'A tua empresa ainda está a aguardar aprovação da coordenação.',
        ]);

        $this->assertGuest();
    }

    public function test_monitor_of_a_pending_empresa_cannot_log_in()
    {
        [, $responsavel] = $this->registar();
        $responsavel->forceFill(['password' => Hash::make('password')])->save();

        $this->entrar('ana.silva@tecnoporto.pt')->assertSessionHasErrors([
            'email' => 'A empresa ainda não foi aprovada pela coordenação.',
        ]);

        $this->assertGuest();
    }

    public function test_rejected_empresa_only_sees_the_validation_page_and_receives_the_reason_by_email()
    {
        Notification::fake();

        [$conta, $responsavel] = $this->registar();

        Empresa::findOrFail($conta->id)->rejeitar($this->coordenacao(), 'NIF inválido.');

        Notification::assertSentTo($conta, EmpresaRejeitada::class, fn (EmpresaRejeitada $n) => $n->justificacao === 'NIF inválido.');
        Notification::assertNothingSentTo($responsavel);

        $this->entrar('geral@tecnoporto.pt')->assertRedirect(route('dashboard', absolute: false));
        $this->assertAuthenticatedAs($conta);

        $this->get(route('dashboard'))->assertRedirect(route('empresa.validacao'));
    }

    public function test_approved_empresa_is_notified_and_can_log_in()
    {
        Notification::fake();

        [$conta] = $this->registar();
        Empresa::findOrFail($conta->id)->aprovar($this->coordenacao());

        Notification::assertSentTo($conta, EmpresaAprovada::class);

        $this->entrar('geral@tecnoporto.pt')->assertRedirect(route('dashboard', absolute: false));

        $this->assertAuthenticatedAs($conta);
        Notification::assertSentTo($conta, VerifyEmail::class);
    }

    public function test_responsible_monitor_sets_the_password_after_approval()
    {
        Notification::fake();

        [$conta, $responsavel] = $this->registar();
        Empresa::findOrFail($conta->id)->aprovar($this->coordenacao());

        $token = null;
        Notification::assertSentTo($responsavel, DefinirPalavraPasse::class, function (DefinirPalavraPasse $notificacao) use (&$token) {
            $token = $notificacao->token;

            return $notificacao->empresa === 'Tecnoporto, Lda.';
        });

        $this->post(route('password.update'), [
            'token' => $token,
            'email' => 'ana.silva@tecnoporto.pt',
            'password' => 'nova-password',
            'password_confirmation' => 'nova-password',
        ])->assertSessionHasNoErrors();

        // o link veio por email, por isso o email fica confirmado
        $this->assertNotNull($responsavel->fresh()->email_verified_at);

        $this->entrar('ana.silva@tecnoporto.pt', 'nova-password')
            ->assertRedirect(route('dashboard', absolute: false));

        $this->assertAuthenticatedAs($responsavel);
    }

    public function test_rejeicao_definitiva_avisa_que_nao_ha_reenvio()
    {
        Notification::fake();

        [$conta] = $this->registar();
        $empresa = Empresa::findOrFail($conta->id);
        $empresa->rejeitar($this->coordenacao(), 'Empresa fora do âmbito.', reenvioPermitido: false);

        $this->assertFalse($empresa->fresh()->reenvio_permitido);
        Notification::assertSentTo($conta, EmpresaRejeitada::class, fn (EmpresaRejeitada $n) => $n->reenvioPermitido === false);
    }

    public function test_reabrir_a_validacao_volta_a_por_a_empresa_pendente()
    {
        [$conta] = $this->registar();
        $empresa = Empresa::findOrFail($conta->id);
        $empresa->rejeitar($this->coordenacao(), 'Morada incompleta.', reenvioPermitido: false);

        $empresa->reabrirValidacao();
        $empresa->refresh();

        $this->assertSame('pendente', $empresa->estado_validacao);
        $this->assertTrue($empresa->reenvio_permitido);
        // a justificação antiga fica para a coordenação a ver
        $this->assertSame('Morada incompleta.', $empresa->justificacao_rejeicao);
        $this->assertTrue($empresa->reenviada);

        $this->entrar('geral@tecnoporto.pt')->assertSessionHasErrors([
            'email' => 'A tua empresa ainda está a aguardar aprovação da coordenação.',
        ]);
    }

    public function test_aprovar_depois_de_rejeitar_limpa_a_justificacao()
    {
        Notification::fake();

        [$conta] = $this->registar();
        $empresa = Empresa::findOrFail($conta->id);
        $coordenador = $this->coordenacao();

        $empresa->rejeitar($coordenador, 'NIF inválido.');
        $empresa->aprovar($coordenador);
        $empresa->refresh();

        $this->assertSame('aprovada', $empresa->estado_validacao);
        $this->assertNull($empresa->justificacao_rejeicao);
        $this->assertFalse($empresa->reenviada);
        $this->assertSame($coordenador->id, $empresa->validado_por);
        $this->assertNotNull($empresa->data_validacao);
    }

    public function test_empresa_aprovada_entra_com_o_email_em_maiusculas()
    {
        Notification::fake();

        [$conta] = $this->registar();
        Empresa::findOrFail($conta->id)->aprovar($this->coordenacao());

        $this->entrar('GERAL@TECNOPORTO.PT')->assertRedirect(route('dashboard', absolute: false));

        $this->assertAuthenticatedAs($conta);
    }

    public function test_deactivated_user_cannot_log_in()
    {
        $user = User::factory()->desativado()->create();

        $this->entrar($user->email)->assertSessionHasErrors(['email' => 'Esta conta está desativada.']);

        $this->assertGuest();
    }

    public function test_wrong_password_does_not_reveal_the_empresa_state()
    {
        $this->registar();

        $this->entrar('geral@tecnoporto.pt', 'errada')
            ->assertSessionHasErrors(['email' => __('auth.failed')]);
    }

    public function test_nif_must_have_nine_digits()
    {
        $this->post(route('register.store'), $this->dados(['nif' => '12345']))
            ->assertSessionHasErrors('nif');

        $this->assertDatabaseMissing('empresas', ['nif' => '500000042']);
    }

    public function test_emails_must_be_unique_regardless_of_case()
    {
        User::factory()->create(['email' => 'ana.silva@tecnoporto.pt']);

        $this->post(route('register.store'), $this->dados())
            ->assertSessionHasErrors('responsavel_email');

        $this->assertDatabaseMissing('empresas', ['nif' => '500000042']);
    }

    public function test_responsible_email_must_be_different_from_the_empresa_email()
    {
        $this->post(route('register.store'), $this->dados(['responsavel_email' => 'geral@tecnoporto.pt']))
            ->assertSessionHasErrors('responsavel_email');

        $this->assertDatabaseMissing('empresas', ['nif' => '500000042']);
    }

    public function test_campos_obrigatorios_em_falta_sao_recusados()
    {
        $this->post(route('register.store'), [])->assertSessionHasErrors([
            'empresa_nome', 'nif', 'morada', 'area_atividade', 'email', 'password', 'responsavel_nome', 'responsavel_email',
        ]);

        $this->assertDatabaseCount('users', 0);
    }

    public function test_nao_se_pode_registar_um_nif_repetido()
    {
        $this->registar();

        // o mesmo NIF escrito sem espaços continua a ser o mesmo
        $this->post(route('register.store'), $this->dados([
            'nif' => '500000042',
            'email' => 'outra@empresa.pt',
            'responsavel_email' => 'outro@empresa.pt',
        ]))->assertSessionHasErrors(['nif' => 'Já existe uma empresa registada com este NIF.']);

        $this->assertDatabaseCount('empresas', 1);
    }

    public function test_email_da_empresa_repetido_com_maiusculas_e_recusado()
    {
        User::factory()->create(['email' => 'geral@tecnoporto.pt']);

        $this->post(route('register.store'), $this->dados(['email' => 'GERAL@TECNOPORTO.PT']))
            ->assertSessionHasErrors(['email' => 'Já existe uma conta com este email.']);

        $this->assertDatabaseMissing('empresas', ['nif' => '500000042']);
    }

    public function test_as_palavras_passe_tem_de_coincidir()
    {
        $this->post(route('register.store'), $this->dados(['password_confirmation' => 'outra-coisa']))
            ->assertSessionHasErrors(['password' => 'As palavras-passe não coincidem.']);

        $this->assertDatabaseMissing('empresas', ['nif' => '500000042']);
    }

    public function test_o_responsavel_nao_entra_com_a_palavra_passe_da_empresa()
    {
        [$conta] = $this->registar();
        Empresa::findOrFail($conta->id)->aprovar($this->coordenacao());

        // a conta do responsável fica com uma palavra-passe aleatória até ele a definir
        $this->entrar('ana.silva@tecnoporto.pt')->assertSessionHasErrors(['email' => __('auth.failed')]);

        $this->assertGuest();
    }
}
