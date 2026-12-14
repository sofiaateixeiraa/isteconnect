<?php

namespace App\Http\Requests\Coordenacao;

use App\Rules\UnicoSemMaiusculas;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// novo utilizador criado pela coordenação: os monitores ficam de fora, são as empresas que os criam
class UtilizadorRequest extends FormRequest
{
    public const TIPOS = ['aluno', 'professor', 'coordenacao'];

    // só a coordenação chega aqui (middleware role:coordenacao nas rotas)
    public function authorize(): bool
    {
        return true;
    }

    // o email guarda-se sempre em minúsculas, como no registo das empresas
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => mb_strtolower(trim($this->input('email')))]);
        }

        if (is_string($this->input('numero'))) {
            $this->merge(['numero' => trim($this->input('numero'))]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'tipo' => ['required', Rule::in(self::TIPOS)],
            'nome' => ['required', 'string', 'max:150'],
            'email' => [
                'required', 'string', 'email', 'max:150',
                new UnicoSemMaiusculas('users', 'email', 'Já existe uma conta com este email.'),
            ],

            // só para alunos
            'numero' => [
                'exclude_unless:tipo,aluno', 'required', 'string', 'max:20',
                new UnicoSemMaiusculas('alunos', 'numero', 'Já existe um aluno com este número.'),
            ],
            'curso_id' => ['exclude_unless:tipo,aluno', 'required', 'integer', Rule::exists('cursos', 'id')],
            'ano' => ['exclude_unless:tipo,aluno', 'required', 'integer', Rule::in([1, 2])],

            // só para professores
            'departamento' => ['exclude_unless:tipo,professor', 'nullable', 'string', 'max:100'],
            'coordenacao' => ['exclude_unless:tipo,professor', 'boolean'],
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
        ];
    }
}
