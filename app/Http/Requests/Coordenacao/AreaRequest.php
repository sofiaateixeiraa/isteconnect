<?php

namespace App\Http\Requests\Coordenacao;

use App\Models\Area;
use App\Rules\UnicoSemMaiusculas;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

// serve para criar e para editar: ao editar, a rota traz a área e ela não conta como repetida
class AreaRequest extends FormRequest
{
    // só a coordenação chega aqui (middleware role:coordenacao nas rotas)
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $area = $this->route('area');
        $ignorarId = $area instanceof Area ? $area->id : null;

        return [
            'nome' => [
                'required', 'string', 'max:100',
                new UnicoSemMaiusculas('areas', 'nome', 'Já existe uma área com este nome.', $ignorarId),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nome.required' => 'O nome da área é obrigatório.',
            'nome.max' => 'O nome da área não pode ter mais de :max caracteres.',
        ];
    }
}
