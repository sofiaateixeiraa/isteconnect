import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import AreaController from '@/actions/App/Http/Controllers/Coordenacao/AreaController';
import CursoController from '@/actions/App/Http/Controllers/Coordenacao/CursoController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Curso = {
    id: number;
    sigla: string | null;
    nome: string;
    alunos_count: number;
    ofertas_count: number;
};

type Area = {
    id: number;
    nome: string;
    ofertas_count: number;
};

type Props = {
    cursos: Curso[];
    areas: Area[];
};

const botaoPrincipal =
    'rounded-[4px] bg-[#0A6FC2] px-5 text-white hover:bg-[#085EA6]';
const botaoContorno =
    'rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2] hover:bg-[#0A6FC2]/10 hover:text-[#0A6FC2]';
const campo =
    'h-11 rounded-md border-[#9CA3AF] bg-white px-3 text-[15px] text-[#1F2937] shadow-none focus-visible:border-[#0A6FC2] focus-visible:ring-[#0A6FC2]/20';

export default function CursosAreas({ cursos, areas }: Props) {
    return (
        <>
            <Head title="Cursos e áreas" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <header className="space-y-0.5">
                    <h1 className="text-[28px] font-semibold text-[#0B2E4F]">
                        Cursos e áreas
                    </h1>
                    <p className="text-sm text-[#6B7280]">
                        Listas usadas nos perfis dos alunos e nas ofertas das
                        empresas
                    </p>
                </header>

                <div className="grid items-start gap-5 lg:grid-cols-2">
                    <Cartao
                        titulo="Cursos"
                        acao={<CursoDialog />}
                        vazio="Ainda não há cursos."
                    >
                        {cursos.map((curso) => (
                            <Linha
                                key={curso.id}
                                titulo={curso.sigla ?? curso.nome}
                                detalhe={[
                                    curso.sigla ? curso.nome : null,
                                    contar(
                                        curso.alunos_count,
                                        'aluno',
                                        'alunos',
                                    ),
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                acao={<CursoDialog curso={curso} />}
                            />
                        ))}
                    </Cartao>

                    <Cartao
                        titulo="Áreas"
                        acao={<AreaDialog />}
                        vazio="Ainda não há áreas."
                    >
                        {areas.map((area) => (
                            <Linha
                                key={area.id}
                                titulo={area.nome}
                                detalhe={contar(
                                    area.ofertas_count,
                                    'oferta',
                                    'ofertas',
                                )}
                                acao={<AreaDialog area={area} />}
                            />
                        ))}
                    </Cartao>
                </div>

                <p className="text-[13px] text-[#6B7280]">
                    Um curso ou área com alunos ou ofertas associados não se
                    apaga, só se edita.
                </p>
            </div>
        </>
    );
}

function Cartao({
    titulo,
    acao,
    vazio,
    children,
}: {
    titulo: string;
    acao: React.ReactNode;
    vazio: string;
    children: React.ReactNode[];
}) {
    return (
        <section className="rounded-md border border-[#D9DEE5] bg-white px-7 pt-7 pb-6">
            <div className="mb-2 flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-[#0B2E4F]">
                    {titulo}
                </h2>
                {acao}
            </div>

            {children.length > 0 ? (
                <ul>{children}</ul>
            ) : (
                <p className="py-8 text-center text-sm text-[#6B7280]">
                    {vazio}
                </p>
            )}
        </section>
    );
}

function Linha({
    titulo,
    detalhe,
    acao,
}: {
    titulo: string;
    detalhe: string;
    acao: React.ReactNode;
}) {
    return (
        <li className="flex items-center justify-between gap-4 border-b border-[#E3E7EC] py-3">
            <div className="min-w-0">
                <div className="text-[15px] text-[#1F2937]">{titulo}</div>
                <div className="truncate text-sm text-[#6B7280]">{detalhe}</div>
            </div>
            {acao}
        </li>
    );
}

// o mesmo diálogo cria (sem curso) e edita (com curso, já preenchido)
function CursoDialog({ curso }: { curso?: Curso }) {
    const [open, setOpen] = useState(false);
    const id = curso ? `curso-${curso.id}` : 'curso-novo';
    const podeApagar =
        !!curso && curso.alunos_count === 0 && curso.ofertas_count === 0;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Gatilho editar={!!curso} novo="Novo curso" />

            <DialogContent className="gap-0 bg-white p-8 text-[#1F2937] sm:max-w-[520px]">
                <Form
                    {...(curso
                        ? CursoController.update.form(curso.id)
                        : CursoController.store.form())}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setOpen(false)}
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <Cabecalho
                                titulo={curso ? 'Editar curso' : 'Novo curso'}
                                descricao="Aparece no perfil dos alunos e nas ofertas das empresas."
                            />

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`${id}-sigla`}
                                    className="text-sm font-normal"
                                >
                                    Sigla
                                </Label>
                                <Input
                                    id={`${id}-sigla`}
                                    name="sigla"
                                    required
                                    maxLength={20}
                                    defaultValue={curso?.sigla ?? ''}
                                    placeholder="TPSI"
                                    autoComplete="off"
                                    aria-invalid={!!errors.sigla}
                                    className={`${campo} uppercase placeholder:normal-case`}
                                />
                                <InputError message={errors.sigla} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`${id}-nome`}
                                    className="text-sm font-normal"
                                >
                                    Nome completo
                                </Label>
                                <Input
                                    id={`${id}-nome`}
                                    name="nome"
                                    required
                                    maxLength={100}
                                    defaultValue={curso?.nome ?? ''}
                                    placeholder="Tecnologias e Programação de Sistemas de Informação"
                                    autoComplete="off"
                                    aria-invalid={!!errors.nome}
                                    className={campo}
                                />
                                <InputError message={errors.nome} />
                            </div>

                            <Botoes
                                processing={processing}
                                submeter={
                                    curso ? 'Guardar alterações' : 'Criar curso'
                                }
                            />
                        </>
                    )}
                </Form>

                {podeApagar && (
                    <Apagar
                        form={CursoController.destroy.form(curso.id)}
                        texto="Apagar curso"
                        onApagado={() => setOpen(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

// as áreas só têm o nome
function AreaDialog({ area }: { area?: Area }) {
    const [open, setOpen] = useState(false);
    const id = area ? `area-${area.id}` : 'area-nova';
    const podeApagar = !!area && area.ofertas_count === 0;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Gatilho editar={!!area} novo="Nova área" />

            <DialogContent className="gap-0 bg-white p-8 text-[#1F2937] sm:max-w-[520px]">
                <Form
                    {...(area
                        ? AreaController.update.form(area.id)
                        : AreaController.store.form())}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setOpen(false)}
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <Cabecalho
                                titulo={area ? 'Editar área' : 'Nova área'}
                                descricao="Aparece nas ofertas das empresas."
                            />

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`${id}-nome`}
                                    className="text-sm font-normal"
                                >
                                    Nome
                                </Label>
                                <Input
                                    id={`${id}-nome`}
                                    name="nome"
                                    required
                                    maxLength={100}
                                    defaultValue={area?.nome ?? ''}
                                    placeholder="Desenvolvimento web"
                                    autoComplete="off"
                                    aria-invalid={!!errors.nome}
                                    className={campo}
                                />
                                <InputError message={errors.nome} />
                            </div>

                            <Botoes
                                processing={processing}
                                submeter={
                                    area ? 'Guardar alterações' : 'Criar área'
                                }
                            />
                        </>
                    )}
                </Form>

                {podeApagar && (
                    <Apagar
                        form={AreaController.destroy.form(area.id)}
                        texto="Apagar área"
                        onApagado={() => setOpen(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

// "Novo …" é um botão com contorno, "Editar" é só texto azul
function Gatilho({ editar, novo }: { editar: boolean; novo: string }) {
    return (
        <DialogTrigger asChild>
            {editar ? (
                <button
                    type="button"
                    className="shrink-0 rounded-sm text-sm font-medium text-[#0A6FC2] hover:underline focus-visible:ring-2 focus-visible:ring-[#0A6FC2]/40 focus-visible:outline-none"
                >
                    Editar
                </button>
            ) : (
                <Button variant="outline" className={`h-11 ${botaoContorno}`}>
                    {novo}
                </Button>
            )}
        </DialogTrigger>
    );
}

function Cabecalho({
    titulo,
    descricao,
}: {
    titulo: string;
    descricao: string;
}) {
    return (
        <DialogHeader className="gap-3 text-left">
            <DialogTitle className="text-2xl font-semibold text-[#0B2E4F]">
                {titulo}
            </DialogTitle>
            <DialogDescription className="text-[15px] text-[#6B7280]">
                {descricao}
            </DialogDescription>
        </DialogHeader>
    );
}

function Botoes({
    processing,
    submeter,
}: {
    processing: boolean;
    submeter: string;
}) {
    return (
        <div className="mt-1 flex gap-3">
            <Button
                type="submit"
                disabled={processing}
                className={`h-11 ${botaoPrincipal}`}
            >
                {submeter}
            </Button>
            <DialogClose asChild>
                <Button
                    type="button"
                    variant="outline"
                    className={`h-11 ${botaoContorno}`}
                >
                    Cancelar
                </Button>
            </DialogClose>
        </div>
    );
}

// só aparece ao editar um curso/área sem alunos nem ofertas; pede uma segunda confirmação
function Apagar({
    form,
    texto,
    onApagado,
}: {
    form: { action: string; method: 'get' | 'post' };
    texto: string;
    onApagado: () => void;
}) {
    const [confirmar, setConfirmar] = useState(false);

    return (
        <Form
            {...form}
            options={{ preserveScroll: true }}
            onSuccess={onApagado}
            className="mt-6 flex items-center justify-between gap-3 border-t border-[#E3E7EC] pt-5"
        >
            {({ processing }) =>
                confirmar ? (
                    <>
                        <span className="text-sm text-[#6B7280]">
                            Tens a certeza? Não se pode desfazer.
                        </span>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setConfirmar(false)}
                                className="text-sm text-[#4B5563] hover:underline"
                            >
                                Não
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="text-sm font-medium text-[#B42318] hover:underline disabled:opacity-50"
                            >
                                Sim, apagar
                            </button>
                        </div>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => setConfirmar(true)}
                        className="text-sm font-medium text-[#B42318] hover:underline"
                    >
                        {texto}
                    </button>
                )
            }
        </Form>
    );
}

// 1 aluno, 84 alunos
function contar(n: number, singular: string, plural: string) {
    return `${n} ${n === 1 ? singular : plural}`;
}
