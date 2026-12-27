<?php

namespace App\Http\Controllers\Empresa;

use App\Http\Controllers\Controller;
use App\Http\Requests\Empresa\OfertaRequest;
use App\Models\Area;
use App\Models\Curso;
use App\Models\Empresa;
use App\Models\Monitor;
use App\Models\Oferta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response;

class OfertaController extends Controller
{
    // todas as ofertas da empresa, incluindo os rascunhos propostos pelos monitores (E1)
    public function index(Request $request): Response
    {
        $ofertas = $request->user()->empresa->ofertas()
            ->with('monitor.user:id,nome')
            ->withCount(['candidaturas', 'candidaturasAceites'])
            ->latest('id')
            ->get()
            ->map(fn (Oferta $oferta) => [
                'id' => $oferta->id,
                'titulo' => $oferta->titulo,
                'monitor' => $oferta->monitor?->user?->nome,
                'estado' => $oferta->estado,
                'vagas' => $oferta->vagas,
                'vagas_ocupadas' => $oferta->candidaturas_aceites_count,
                'candidaturas' => $oferta->candidaturas_count,
                'proposta_monitor' => $oferta->propostaPorMonitor(),
            ]);

        return Inertia::render('empresa/ofertas/index', ['ofertas' => $ofertas]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('empresa/ofertas/formulario', [
            'oferta' => null,
            ...$this->opcoes($request->user()->empresa),
        ]);
    }

    public function store(OfertaRequest $request): RedirectResponse
    {
        $oferta = $request->user()->empresa->ofertas()->make();
        $oferta->criada_por = $request->user()->id;

        return $this->guardar($request, $oferta);
    }

    public function edit(Request $request, Oferta $oferta): Response|RedirectResponse
    {
        $this->garantirDaEmpresa($request, $oferta);

        if (! $oferta->podeSerEditada()) {
            return $this->recusar("A oferta {$oferta->titulo} já não pode ser editada.");
        }

        return Inertia::render('empresa/ofertas/formulario', [
            'oferta' => [
                'id' => $oferta->id,
                'estado' => $oferta->estado,
                ...$this->dadosDe($oferta),
                'vagas_ocupadas' => $oferta->vagasOcupadas(),
                'proposta_monitor' => $oferta->propostaPorMonitor(),
            ],
            ...$this->opcoes($request->user()->empresa),
        ]);
    }

    public function update(OfertaRequest $request, Oferta $oferta): RedirectResponse
    {
        if (! $oferta->podeSerEditada()) {
            return $this->recusar("A oferta {$oferta->titulo} já não pode ser editada.");
        }

        return $this->guardar($request, $oferta);
    }

    // publica um rascunho a partir da lista; se faltarem dados, abre o formulário com os campos assinalados
    public function publicar(Request $request, Oferta $oferta): RedirectResponse
    {
        $this->garantirDaEmpresa($request, $oferta);

        if ($oferta->estado !== 'rascunho') {
            return $this->recusar("A oferta {$oferta->titulo} já não é um rascunho.");
        }

        $validador = Validator::make(
            $this->dadosDe($oferta),
            OfertaRequest::regras($request->user()->empresa, $oferta, true),
            OfertaRequest::mensagens(),
            OfertaRequest::atributos(),
        );

        if ($validador->fails()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Corrige os campos assinalados antes de publicar a oferta.',
            ]);

            return to_route('empresa.ofertas.edit', $oferta)->withErrors($validador);
        }

        $oferta->publicar();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Oferta {$oferta->titulo} publicada."]);

        return to_route('empresa.ofertas.index');
    }

    // deixa de aceitar candidaturas, as que já existem ficam como estão
    public function encerrar(Request $request, Oferta $oferta): RedirectResponse
    {
        $this->garantirDaEmpresa($request, $oferta);

        if ($oferta->estado !== 'publicada') {
            return $this->recusar("A oferta {$oferta->titulo} não está publicada.");
        }

        $oferta->encerrar();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Oferta {$oferta->titulo} encerrada."]);

        return to_route('empresa.ofertas.index');
    }

    // uma oferta com candidaturas não se remove (a chave estrangeira também não deixava)
    public function destroy(Request $request, Oferta $oferta): RedirectResponse
    {
        $this->garantirDaEmpresa($request, $oferta);

        if ($oferta->candidaturas()->exists()) {
            return $this->recusar("A oferta {$oferta->titulo} tem candidaturas, por isso só pode ser encerrada.");
        }

        $oferta->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Oferta {$oferta->titulo} removida."]);

        return to_route('empresa.ofertas.index');
    }

    private function guardar(OfertaRequest $request, Oferta $oferta): RedirectResponse
    {
        $dados = $request->validated();
        $publicar = $request->querPublicar() && $oferta->estado === 'rascunho';

        DB::transaction(function () use ($oferta, $dados, $publicar): void {
            $oferta->fill($dados)->save();
            $oferta->cursos()->sync($dados['cursos'] ?? []);

            if ($publicar) {
                $oferta->publicar();
            }
        });

        $mensagem = match (true) {
            $publicar => "Oferta {$oferta->titulo} publicada.",
            $oferta->estado === 'rascunho' => "Rascunho {$oferta->titulo} guardado.",
            default => "Oferta {$oferta->titulo} atualizada.",
        };

        Inertia::flash('toast', ['type' => 'success', 'message' => $mensagem]);

        return to_route('empresa.ofertas.index');
    }

    /**
     * Os campos do formulário, com os valores guardados na oferta.
     *
     * @return array<string, mixed>
     */
    private function dadosDe(Oferta $oferta): array
    {
        return [
            ...$oferta->only(['titulo', 'area_id', 'regime', 'localizacao', 'descricao', 'requisitos', 'horario', 'vagas', 'monitor_id']),
            'data_inicio' => $oferta->data_inicio?->toDateString(),
            'data_fim' => $oferta->data_fim?->toDateString(),
            'cursos' => $oferta->cursos()->pluck('cursos.id')->all(),
        ];
    }

    /**
     * As listas do formulário.
     *
     * @return array<string, mixed>
     */
    private function opcoes(Empresa $empresa): array
    {
        return [
            'areas' => Area::orderBy('nome')->get(['id', 'nome']),
            'cursos' => Curso::orderBy('nome')->get(['id', 'sigla', 'nome']),
            'monitores' => $empresa->monitoresAtivos()
                ->with('user:id,nome')
                ->get()
                ->map(fn (Monitor $monitor) => ['id' => $monitor->user_id, 'nome' => $monitor->user->nome])
                ->sortBy('nome')
                ->values(),
        ];
    }

    // as ofertas das outras empresas são tratadas como se não existissem
    private function garantirDaEmpresa(Request $request, Oferta $oferta): void
    {
        abort_unless($oferta->empresa_id === $request->user()->id, 404);
    }

    private function recusar(string $mensagem): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'error', 'message' => $mensagem]);

        return to_route('empresa.ofertas.index');
    }
}
