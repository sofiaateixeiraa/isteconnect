import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import OfertaController from '@/actions/App/Http/Controllers/Empresa/OfertaController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { index as ofertasIndex } from '@/routes/empresa/ofertas';

type Oferta = {
    id: number;
    estado: 'rascunho' | 'publicada';
    titulo: string;
    area_id: number;
    regime: string;
    localizacao: string | null;
    cursos: number[];
    descricao: string | null;
    requisitos: string | null;
    data_inicio: string | null;
    data_fim: string | null;
    horario: string | null;
    vagas: number;
    vagas_ocupadas: number;
    monitor_id: number | null;
    proposta_monitor: boolean;
};

type Curso = { id: number; sigla: string | null; nome: string };

type Props = {
    // null ao criar
    oferta: Oferta | null;
    areas: { id: number; nome: string }[];
    cursos: Curso[];
    monitores: { id: number; nome: string }[];
};

const regimes = [
    { valor: 'presencial', titulo: 'Presencial' },
    { valor: 'remoto', titulo: 'Remoto' },
    { valor: 'hibrido', titulo: 'Híbrido' },
];

const base =
    'w-full rounded-md border border-[#9CA3AF] bg-white px-3 text-[15px] text-[#1F2937] shadow-none outline-none placeholder:text-[#6B7280] focus-visible:border-[#0A6FC2] focus-visible:ring-[3px] focus-visible:ring-[#0A6FC2]/20 aria-invalid:border-destructive';
const campo = `${base} h-11`;
const areaTexto = `${base} resize-y py-2.5`;
const botaoPrincipal =
    'rounded-[4px] bg-[#0A6FC2] px-5 text-white hover:bg-[#085EA6]';
const botaoContorno =
    'rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2] hover:bg-[#0A6FC2]/10 hover:text-[#0A6FC2]';

function descricaoPagina(oferta: Oferta | null) {
    if (!oferta) {
        return 'Preenche os dados da oferta de estágio.';
    }

    if (oferta.estado === 'publicada') {
        return 'Esta oferta está publicada. As alterações ficam logo visíveis para os alunos.';
    }

    return oferta.proposta_monitor
        ? 'Rascunho proposto pelo monitor. Só fica visível para os alunos depois de o publicares.'
        : 'Rascunho. Só fica visível para os alunos depois de o publicares.';
}

export default function Formulario({
    oferta,
    areas,
    cursos,
    monitores,
}: Props) {
    // os erros vêm da página e não do Form, porque ao publicar a partir da lista também se chega aqui com erros
    const errors = usePage().props.errors as Record<string, string>;
    const publicada = oferta?.estado === 'publicada';
    const titulo = oferta ? 'Editar oferta' : 'Criar oferta';
    // um monitor que entretanto foi desativado já não está na lista
    const monitorAtivo = monitores.some((m) => m.id === oferta?.monitor_id);
    const erroCursos = Object.entries(errors).find(([nome]) =>
        nome.startsWith('cursos'),
    )?.[1];

    return (
        <>
            <Head title={titulo} />

            <div className="flex flex-col gap-6 px-8 py-8">
                <header className="space-y-0.5">
                    <h1 className="text-[28px] font-semibold text-[#0B2E4F]">
                        {titulo}
                    </h1>
                    <p className="text-sm text-[#6B7280]">
                        {descricaoPagina(oferta)}
                    </p>
                </header>

                <Form
                    {...(oferta
                        ? OfertaController.update.form(oferta.id)
                        : OfertaController.store.form())}
                    options={{ preserveScroll: 'errors' }}
                    className="flex flex-col gap-5 rounded-md border border-[#D9DEE5] bg-white p-7"
                >
                    {({ processing }) => (
                        <>
                            {/* a tecla Enter usa o primeiro botão do formulário: assim guarda, sem publicar */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="hidden"
                            />

                            <Campo
                                id="titulo"
                                titulo="Título da oferta"
                                erro={errors.titulo}
                            >
                                <Input
                                    id="titulo"
                                    name="titulo"
                                    required
                                    maxLength={150}
                                    defaultValue={oferta?.titulo ?? ''}
                                    placeholder="Programador Web Júnior"
                                    autoComplete="off"
                                    aria-invalid={!!errors.titulo}
                                    className={campo}
                                />
                            </Campo>

                            <div className="grid gap-5 md:grid-cols-3">
                                <Campo
                                    id="area_id"
                                    titulo="Área"
                                    erro={errors.area_id}
                                >
                                    <select
                                        id="area_id"
                                        name="area_id"
                                        required
                                        defaultValue={String(
                                            oferta?.area_id ?? '',
                                        )}
                                        aria-invalid={!!errors.area_id}
                                        className={campo}
                                    >
                                        <option value="" disabled>
                                            Escolhe a área
                                        </option>
                                        {areas.map((area) => (
                                            <option
                                                key={area.id}
                                                value={area.id}
                                            >
                                                {area.nome}
                                            </option>
                                        ))}
                                    </select>
                                </Campo>

                                <Campo
                                    id="localizacao"
                                    titulo="Local"
                                    erro={errors.localizacao}
                                >
                                    <Input
                                        id="localizacao"
                                        name="localizacao"
                                        maxLength={150}
                                        defaultValue={oferta?.localizacao ?? ''}
                                        placeholder="Porto"
                                        autoComplete="off"
                                        aria-invalid={!!errors.localizacao}
                                        className={campo}
                                    />
                                </Campo>

                                <Campo
                                    id="regime"
                                    titulo="Regime"
                                    erro={errors.regime}
                                >
                                    <select
                                        id="regime"
                                        name="regime"
                                        required
                                        defaultValue={
                                            oferta?.regime ?? 'presencial'
                                        }
                                        aria-invalid={!!errors.regime}
                                        className={campo}
                                    >
                                        {regimes.map((regime) => (
                                            <option
                                                key={regime.valor}
                                                value={regime.valor}
                                            >
                                                {regime.titulo}
                                            </option>
                                        ))}
                                    </select>
                                </Campo>
                            </div>

                            <div className="grid gap-x-5 gap-y-2 md:grid-cols-2">
                                <Campo
                                    id="cursos"
                                    titulo="Cursos"
                                    erro={erroCursos}
                                >
                                    <EscolherCursos
                                        cursos={cursos}
                                        iniciais={oferta?.cursos ?? []}
                                        invalido={!!erroCursos}
                                    />
                                </Campo>
                                <Nota>
                                    Podes escolher vários cursos. Se não
                                    escolheres nenhum, a oferta fica aberta a
                                    todos.
                                </Nota>
                            </div>

                            <Campo
                                id="descricao"
                                titulo="Descrição"
                                erro={errors.descricao}
                            >
                                <textarea
                                    id="descricao"
                                    name="descricao"
                                    rows={5}
                                    maxLength={5000}
                                    defaultValue={oferta?.descricao ?? ''}
                                    placeholder="Descreve as tarefas e o enquadramento do estágio…"
                                    aria-invalid={!!errors.descricao}
                                    className={areaTexto}
                                />
                            </Campo>

                            <Campo
                                id="requisitos"
                                titulo="Requisitos (opcional)"
                                erro={errors.requisitos}
                            >
                                <textarea
                                    id="requisitos"
                                    name="requisitos"
                                    rows={4}
                                    maxLength={5000}
                                    defaultValue={oferta?.requisitos ?? ''}
                                    placeholder="Conhecimentos e competências pretendidas…"
                                    aria-invalid={!!errors.requisitos}
                                    className={areaTexto}
                                />
                            </Campo>

                            <div className="grid gap-5 md:grid-cols-2">
                                <Campo
                                    id="data_inicio"
                                    titulo="Data de início prevista"
                                    erro={errors.data_inicio}
                                >
                                    <Input
                                        id="data_inicio"
                                        name="data_inicio"
                                        type="date"
                                        defaultValue={oferta?.data_inicio ?? ''}
                                        aria-invalid={!!errors.data_inicio}
                                        className={campo}
                                    />
                                </Campo>

                                <Campo
                                    id="data_fim"
                                    titulo="Data de fim prevista"
                                    erro={errors.data_fim}
                                >
                                    <Input
                                        id="data_fim"
                                        name="data_fim"
                                        type="date"
                                        defaultValue={oferta?.data_fim ?? ''}
                                        aria-invalid={!!errors.data_fim}
                                        className={campo}
                                    />
                                </Campo>

                                <Campo
                                    id="vagas"
                                    titulo="Número de vagas"
                                    erro={errors.vagas}
                                >
                                    <Input
                                        id="vagas"
                                        name="vagas"
                                        type="number"
                                        required
                                        min={Math.max(
                                            1,
                                            oferta?.vagas_ocupadas ?? 0,
                                        )}
                                        max={100}
                                        defaultValue={oferta?.vagas ?? 1}
                                        aria-invalid={!!errors.vagas}
                                        className={campo}
                                    />
                                </Campo>

                                <Campo
                                    id="horario"
                                    titulo="Horário"
                                    erro={errors.horario}
                                >
                                    <Input
                                        id="horario"
                                        name="horario"
                                        maxLength={100}
                                        defaultValue={oferta?.horario ?? ''}
                                        placeholder="9h00 às 17h00"
                                        autoComplete="off"
                                        aria-invalid={!!errors.horario}
                                        className={campo}
                                    />
                                </Campo>
                            </div>

                            <div className="grid gap-x-5 gap-y-2 md:grid-cols-2">
                                <Campo
                                    id="monitor_id"
                                    titulo="Monitor responsável"
                                    erro={errors.monitor_id}
                                >
                                    <select
                                        id="monitor_id"
                                        name="monitor_id"
                                        defaultValue={
                                            monitorAtivo
                                                ? String(oferta?.monitor_id)
                                                : ''
                                        }
                                        aria-invalid={!!errors.monitor_id}
                                        className={campo}
                                    >
                                        <option value="">
                                            Escolhe o monitor
                                        </option>
                                        {monitores.map((monitor) => (
                                            <option
                                                key={monitor.id}
                                                value={monitor.id}
                                            >
                                                {monitor.nome}
                                            </option>
                                        ))}
                                    </select>
                                </Campo>
                                <Nota>
                                    {oferta?.monitor_id && !monitorAtivo
                                        ? 'O monitor desta oferta foi desativado. Escolhe outro para acompanhar os estagiários.'
                                        : 'Só aparecem monitores ativos. Este monitor acompanha os estagiários desta oferta.'}
                                </Nota>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {publicada ? (
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className={botaoPrincipal}
                                    >
                                        Guardar alterações
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            type="submit"
                                            name="publicar"
                                            value="1"
                                            disabled={processing}
                                            className={botaoPrincipal}
                                        >
                                            Publicar oferta
                                        </Button>
                                        <Button
                                            type="submit"
                                            variant="outline"
                                            disabled={processing}
                                            className={botaoContorno}
                                        >
                                            Guardar rascunho
                                        </Button>
                                    </>
                                )}
                                <Button
                                    asChild
                                    variant="outline"
                                    className={botaoContorno}
                                >
                                    <Link href={ofertasIndex()}>Cancelar</Link>
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

function Campo({
    id,
    titulo,
    erro,
    children,
}: {
    id: string;
    titulo: string;
    erro?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid content-start gap-2">
            <Label htmlFor={id} className="text-[13px] font-medium">
                {titulo}
            </Label>
            {children}
            <InputError message={erro} />
        </div>
    );
}

// texto de ajuda ao lado do campo, alinhado com a caixa e não com o título
function Nota({ children }: { children: React.ReactNode }) {
    return <p className="text-xs text-[#6B7280] md:pt-7">{children}</p>;
}

// lista com várias escolhas; cada curso escolhido vai num input escondido
function EscolherCursos({
    cursos,
    iniciais,
    invalido,
}: {
    cursos: Curso[];
    iniciais: number[];
    invalido: boolean;
}) {
    const [escolhidos, setEscolhidos] = useState(iniciais);
    const resumo = cursos
        .filter((curso) => escolhidos.includes(curso.id))
        .map((curso) => curso.sigla ?? curso.nome)
        .join(', ');

    const mudar = (id: number, marcado: boolean) =>
        setEscolhidos((atuais) =>
            marcado ? [...atuais, id] : atuais.filter((atual) => atual !== id),
        );

    return (
        <>
            {escolhidos.map((id) => (
                <input key={id} type="hidden" name="cursos[]" value={id} />
            ))}

            <DropdownMenu>
                <DropdownMenuTrigger
                    id="cursos"
                    aria-invalid={invalido}
                    className={cn(
                        campo,
                        'flex items-center justify-between gap-2 text-left',
                    )}
                >
                    <span className="truncate">
                        {resumo || 'Todos os cursos'}
                    </span>
                    <ChevronDown className="size-4 shrink-0 text-[#6B7280]" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="start"
                    className="max-h-72 w-(--radix-dropdown-menu-trigger-width) overflow-y-auto bg-white text-[#1F2937]"
                >
                    {cursos.map((curso) => (
                        <DropdownMenuCheckboxItem
                            key={curso.id}
                            checked={escolhidos.includes(curso.id)}
                            onCheckedChange={(marcado) =>
                                mudar(curso.id, marcado)
                            }
                            // para a lista não fechar a cada escolha
                            onSelect={(e) => e.preventDefault()}
                        >
                            {curso.sigla
                                ? `${curso.sigla} · ${curso.nome}`
                                : curso.nome}
                        </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
}
