<?php

namespace App\Http\Requests\Empresa;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// os dados corrigidos por uma empresa rejeitada, com as mesmas regras do registo (ver CreateNewUser)
class ReenvioRequest extends FormRequest
{
    // só a própria empresa chega aqui (middleware role:empresa nas rotas)
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        // o nif pode vir com espaços (ex.: 500 000 018)
        if (is_string($this->input('nif'))) {
            $this->merge(['nif' => preg_replace('/\s+/', '', $this->input('nif'))]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nome' => ['required', 'string', 'max:150'],
            // o nif da própria empresa não conta como repetido
            'nif' => ['required', 'digits:9', Rule::unique('empresas', 'nif')->ignore($this->user()?->id, 'user_id')],
            'area_atividade' => ['required', 'string', 'max:100'],
            // o registo não pede o telefone, por isso aqui também é opcional
            'telefone' => ['nullable', 'string', 'max:20', 'regex:/^\+?[0-9 ]{9,}$/'],
            'morada' => ['required', 'string', 'max:255'],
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
            'nif.digits' => 'O NIF tem de ter 9 dígitos.',
            'nif.unique' => 'Já existe uma empresa registada com este NIF.',
            'telefone.regex' => 'Indica um telefone válido.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'nome' => 'nome da empresa',
            'nif' => 'NIF',
            'area_atividade' => 'área de atividade',
            'telefone' => 'telefone',
            'morada' => 'morada',
        ];
    }
}
