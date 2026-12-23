<?php

namespace App\Http\Requests\Empresa;

use App\Models\Empresa;
use App\Models\Oferta;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// serve para criar e para editar: um rascunho pode ficar incompleto, uma oferta publicada não
class OfertaRequest extends FormRequest
{
    // cada empresa só mexe nas suas ofertas (o middleware role:empresa já garante que é uma empresa)
    public function authorize(): bool
    {
        $oferta = $this->oferta();

        return $oferta === null || $oferta->empresa_id === $this->user()->id;
    }

    // a oferta que se está a editar, ou null ao criar
    public function oferta(): ?Oferta
    {
        $oferta = $this->route('oferta');

        return $oferta instanceof Oferta ? $oferta : null;
    }

    // o botão "Publicar oferta" envia publicar=1, o "Guardar rascunho" não
    public function querPublicar(): bool
    {
        return $this->boolean('publicar');
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Empresa $empresa */
        $empresa = $this->user()->empresa;

        return self::regras($empresa, $this->oferta(), $this->querPublicar());
    }

    /**
     * As regras de uma oferta. Também são usadas ao publicar um rascunho a partir da lista.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public static function regras(Empresa $empresa, ?Oferta $oferta, bool $publicar): array
    {
        $jaPublicada = $oferta?->estado === 'publicada';
        $completa = $publicar || $jaPublicada;
        $obrigatorio = $completa ? 'required' : 'nullable';

        return [
            'titulo' => ['required', 'string', 'max:150'],
            'area_id' => ['required', 'integer', Rule::exists('areas', 'id')],
            'regime' => ['required', Rule::in(Oferta::REGIMES)],
            // num estágio remoto o local é opcional
            'localizacao' => [...($completa ? ['required_unless:regime,remoto'] : []), 'nullable', 'string', 'max:150'],
            // sem cursos = aberta a todos
            'cursos' => ['nullable', 'array'],
            'cursos.*' => ['integer', 'distinct', Rule::exists('cursos', 'id')],
            'descricao' => [$obrigatorio, 'string', 'max:5000'],
            'requisitos' => ['nullable', 'string', 'max:5000'],
            // uma oferta já publicada pode continuar aberta depois da data de início
            'data_inicio' => [$obrigatorio, 'date_format:Y-m-d', ...($publicar && ! $jaPublicada ? ['after_or_equal:today'] : [])],
            'data_fim' => [$obrigatorio, 'date_format:Y-m-d', 'after:data_inicio'],
            'horario' => [$obrigatorio, 'string', 'max:100'],
            // não pode ter menos vagas do que as que já foram ocupadas
            'vagas' => ['required', 'integer', 'min:'.max(1, $oferta?->vagasOcupadas() ?? 0), 'max:100'],
            'monitor_id' => [$obrigatorio, 'integer', Rule::in($empresa->monitoresAtivos()->pluck('user_id'))],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return self::mensagens();
    }

    /**
     * @return array<string, string>
     */
    public static function mensagens(): array
    {
        return [
            'required' => 'O campo :attribute é obrigatório.',
            'required_unless' => 'O campo :attribute é obrigatório, a não ser que o regime seja remoto.',
            'max' => 'O campo :attribute não pode ter mais de :max caracteres.',
            'date_format' => 'Indica uma data válida.',
            'area_id.exists' => 'Escolhe uma área da lista.',
            'regime.in' => 'Escolhe um regime da lista.',
            'cursos.*.exists' => 'Escolhe cursos da lista.',
            'data_inicio.after_or_equal' => 'A data de início não pode ser anterior a hoje.',
            'data_fim.after' => 'A data de fim tem de ser depois da data de início.',
            'vagas.integer' => 'Indica o número de vagas.',
            'vagas.min' => 'O número de vagas não pode ser inferior a :min.',
            'vagas.max' => 'O número de vagas não pode ser superior a :max.',
            'monitor_id.in' => 'Escolhe um monitor ativo da empresa.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return self::atributos();
    }

    /**
     * @return array<string, string>
     */
    public static function atributos(): array
    {
        return [
            'titulo' => 'título',
            'area_id' => 'área',
            'regime' => 'regime',
            'localizacao' => 'local',
            'cursos' => 'cursos',
            'descricao' => 'descrição',
            'requisitos' => 'requisitos',
            'data_inicio' => 'data de início',
            'data_fim' => 'data de fim',
            'horario' => 'horário',
            'vagas' => 'número de vagas',
            'monitor_id' => 'monitor responsável',
        ];
    }
}
