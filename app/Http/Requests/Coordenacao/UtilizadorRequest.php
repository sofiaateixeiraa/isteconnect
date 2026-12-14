<?php

namespace App\Http\Requests\Coordenacao;

use App\Models\User;
use App\Rules\UnicoSemMaiusculas;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// serve para criar e para editar: ao criar escolhe-se o tipo, ao editar o tipo vem da conta e não muda
class UtilizadorRequest extends FormRequest
{
    // os monitores não se criam aqui, são as empresas que os criam (mas a coordenação pode editá-los)
    public const TIPOS_NOVOS = ['aluno', 'professor', 'coordenacao'];

    // só a coordenação chega aqui (middleware role:coordenacao nas rotas)
    public function authorize(): bool
    {
        return true;
    }

    // a conta que se está a editar, ou null ao criar
    public function utilizador(): ?User
    {
        $utilizador = $this->route('utilizador');

        return $utilizador instanceof User ? $utilizador : null;
    }

    protected function prepareForValidation(): void
    {
        // o email guarda-se sempre em minúsculas, como no registo das empresas
        if (is_string($this->input('email'))) {
            $this->merge(['email' => mb_strtolower(trim($this->input('email')))]);
        }

        if (is_string($this->input('numero'))) {
            $this->merge(['numero' => trim($this->input('numero'))]);
        }

        if ($utilizador = $this->utilizador()) {
            $this->merge(['tipo' => self::tipoDe($utilizador)]);
        }
    }

    // o tipo que decide os campos do formulário
    public static function tipoDe(User $user): string
    {
        foreach (['aluno', 'professor', 'monitor'] as $tipo) {
            if ($user->temRole($tipo)) {
                return $tipo;
            }
        }

        return 'coordenacao';
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $id = $this->utilizador()?->id;

        return [
            'tipo' => ['required', Rule::in($id ? [...self::TIPOS_NOVOS, 'monitor'] : self::TIPOS_NOVOS)],
            'nome' => ['required', 'string', 'max:150'],
            'email' => [
                'required', 'string', 'email', 'max:150',
                new UnicoSemMaiusculas('users', 'email', 'Já existe uma conta com este email.', $id),
            ],

            // só para alunos
            'numero' => [
                'exclude_unless:tipo,aluno', 'required', 'string', 'max:20',
                new UnicoSemMaiusculas('alunos', 'numero', 'Já existe um aluno com este número.', $id, 'user_id'),
            ],
            'curso_id' => ['exclude_unless:tipo,aluno', 'required', 'integer', Rule::exists('cursos', 'id')],
            'ano' => ['exclude_unless:tipo,aluno', 'required', 'integer', Rule::in([1, 2])],

            // só para professores
            'departamento' => ['exclude_unless:tipo,professor', 'nullable', 'string', 'max:100'],
            'coordenacao' => ['exclude_unless:tipo,professor', 'boolean'],

            // só para monitores
            'cargo' => ['exclude_unless:tipo,monitor', 'nullable', 'string', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => 'O campo :attribute é obrigatório.',
            'max' => 'O campo :attribute não pode ter mais de :max caracteres.',
            'email.email' => 'Indica um email válido.',
            'tipo.in' => 'Escolhe o tipo de utilizador.',
            'curso_id.exists' => 'Escolhe um curso da lista.',
            'ano.in' => 'O ano tem de ser 1 ou 2.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'tipo' => 'tipo',
            'nome' => 'nome',
            'email' => 'email',
            'numero' => 'número',
            'curso_id' => 'curso',
            'ano' => 'ano',
            'departamento' => 'departamento',
            'cargo' => 'cargo',
        ];
    }
}
