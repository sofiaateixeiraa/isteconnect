<?php

namespace App\Http\Requests\Coordenacao;

use App\Models\Curso;
use App\Rules\UnicoSemMaiusculas;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

// serve para criar e para editar: ao editar, a rota traz o curso e ele não conta como repetido
class CursoRequest extends FormRequest
{
    // só a coordenação chega aqui (middleware role:coordenacao nas rotas)
    public function authorize(): bool
    {
        return true;
    }

    // a sigla guarda-se sempre em maiúsculas (ex.: "tpsi" fica "TPSI")
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('sigla'))) {
            $this->merge(['sigla' => mb_strtoupper($this->input('sigla'))]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $curso = $this->route('curso');
        $ignorarId = $curso instanceof Curso ? $curso->id : null;

        return [
            'sigla' => [
                'required', 'string', 'max:20',
                new UnicoSemMaiusculas('cursos', 'sigla', 'Já existe um curso com esta sigla.', $ignorarId),
            ],
            'nome' => [
                'required', 'string', 'max:100',
                new UnicoSemMaiusculas('cursos', 'nome', 'Já existe um curso com este nome.', $ignorarId),
            ],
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
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'sigla' => 'sigla',
            'nome' => 'nome completo',
        ];
    }
}
