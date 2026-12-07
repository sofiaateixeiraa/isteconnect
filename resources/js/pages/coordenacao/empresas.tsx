import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import EmpresaValidacaoController from '@/actions/App/Http/Controllers/Coordenacao/EmpresaValidacaoController';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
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
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { index as empresasIndex } from '@/routes/coordenacao/empresas';

type Estado = 'pendente' | 'aprovada' | 'rejeitada';

type Empresa = {
    user_id: number;
    nome: string;
    nif: string;
    area_atividade: string | null;
    estado_validacao: Estado;
    // pendente com uma rejeição anterior
    reenviada: boolean;
    justificacao_rejeicao: string | null;
    reenvio_permitido: boolean | null;
    data_validacao: string | null;
    responsavel: { user: { nome: string } | null } | null;
    validador: { nome: string } | null;
};

type Props = {
    estado: Estado;
    empresas: Empresa[];
    totais: Record<Estado, number>;
};

const separadores: { estado: Estado; titulo: string }[] = [
    { estado: 'pendente', titulo: 'Por aprovar' },
    { estado: 'aprovada', titulo: 'Aprovadas' },
    { estado: 'rejeitada', titulo: 'Rejeitadas' },
];

const notas: Record<Estado, string> = {
    pendente:
        'Só empresas aprovadas ficam visíveis aos alunos e podem publicar ofertas. Rejeitar exige justificação. Empresas reenviadas mostram a justificação da rejeição anterior.',
    aprovada:
        'As empresas aprovadas estão visíveis aos alunos e podem publicar ofertas.',
    rejeitada:
        'As empresas com «Pode reenviar» voltam sozinhas a «Por aprovar» quando corrigem os dados. As definitivas só voltam se a coordenação reabrir a validação.',
};

const vazio: Record<Estado, string> = {
    pendente: 'Não há empresas a aguardar aprovação.',
    aprovada: 'Ainda não há empresas aprovadas.',
    rejeitada: 'Não há empresas rejeitadas.',
};

const th = 'px-4 py-3.5 font-semibold';
const td = 'px-4 py-3.5';

export default function Empresas({ estado, empresas, totais }: Props) {
    return (
        <>
            <Head title="Empresas" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <header className="space-y-0.5">
                    <h1 className="text-[28px] font-semibold text-[#0B2E4F]">
                        Empresas
                    </h1>
                    <p className="text-sm text-[#6B7280]">
                        Valida as empresas que se registam na plataforma
                    </p>
                </header>

                <nav
                    aria-label="Estado das empresas"
                    className="flex gap-2 border-b border-[#D9DEE5]"
                >
                    {separadores.map((separador) => {
                        const ativo = separador.estado === estado;

                        return (
                            <Link
                                key={separador.estado}
                                href={empresasIndex({
                                    query: { estado: separador.estado },
                                })}
                                preserveScroll
                                aria-current={ativo ? 'page' : undefined}
                                className={cn(
                                    '-mb-px border-b-2 px-3.5 pb-3 text-sm',
                                    ativo
                                        ? 'border-[#0A6FC2] font-semibold text-[#0A6FC2]'
                                        : 'border-transparent text-[#4B5563] hover:text-[#1F2937]',
                                )}
                            >
                                {separador.titulo} ({totais[separador.estado]})
                            </Link>
                        );
                    })}
                </nav>

                <div className="overflow-x-auto rounded-md border border-[#D9DEE5] bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#7FA9C5] text-[13px] text-[#0B2E4F]">
                            <Cabecalho estado={estado} />
                        </thead>
                        <tbody className="divide-y divide-[#E3E7EC] text-[#1F2937]">
                            {empresas.map((empresa) => (
                                <EmpresaRow
                                    key={empresa.user_id}
                                    estado={estado}
                                    empresa={empresa}
                                />
                            ))}

                            {empresas.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-[#6B7280]"
                                    >
                                        {vazio[estado]}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <p className="text-[13px] text-[#6B7280]">{notas[estado]}</p>
            </div>
        </>
    );
}

function Cabecalho({ estado }: { estado: Estado }) {
    const comuns = (
        <>
            <th className={th}>Empresa</th>
            <th className={th}>NIF</th>
            <th className={th}>Área</th>
        </>
    );

    if (estado === 'rejeitada') {
        return (
            <tr>
                {comuns}
                <th className={th}>Rejeitada a</th>
                <th className={th}>Tipo</th>
                <th className={th}>Ações</th>
            </tr>
        );
    }

    if (estado === 'aprovada') {
        return (
            <tr>
                {comuns}
                <th className={th}>Monitor responsável</th>
                <th className={th}>Aprovada a</th>
                <th className={th}>Aprovada por</th>
            </tr>
        );
    }

    return (
        <tr>
            {comuns}
            <th className={th}>Monitor responsável</th>
            <th className={th}>Estado</th>
            <th className={th}>Ações</th>
        </tr>
    );
}

function EmpresaRow({ estado, empresa }: { estado: Estado; empresa: Empresa }) {
    const comuns = (
        <>
            <td className={td}>
                <div>{empresa.nome}</div>
                <Detalhe estado={estado} empresa={empresa} />
            </td>
            <td className={cn(td, 'tabular-nums')}>
                {formatarNif(empresa.nif)}
            </td>
            <td className={td}>{empresa.area_atividade ?? '—'}</td>
        </>
    );

    if (estado === 'rejeitada') {
        const definitiva = empresa.reenvio_permitido === false;

        return (
            <tr>
                {comuns}
                <td className={cn(td, 'tabular-nums')}>
                    {formatarData(empresa.data_validacao)}
                </td>
                <td className={td}>
                    {definitiva ? (
                        <Badge className="rounded-full border border-dashed border-[#6B7280] bg-transparent px-2.5 text-xs font-medium text-[#1F2937]">
                            Definitiva
                        </Badge>
                    ) : (
                        <Badge className="rounded-full border-transparent bg-[#D9C800] px-2.5 text-xs font-medium text-[#3A3500]">
                            Pode reenviar
                        </Badge>
                    )}
                </td>
                <td className={td}>
                    {definitiva ? (
                        <Form
                            {...EmpresaValidacaoController.reabrir.form(
                                empresa.user_id,
                            )}
                            options={{ preserveScroll: true }}
                        >
                            {({ processing }) => (
                                <Button
                                    variant="outline"
                                    disabled={processing}
                                    className="rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2] hover:bg-[#0A6FC2]/10 hover:text-[#0A6FC2]"
                                >
                                    Reabrir validação
                                </Button>
                            )}
                        </Form>
                    ) : (
                        <span className="text-[13px] text-[#6B7280]">
                            À espera da empresa
                        </span>
                    )}
                </td>
            </tr>
        );
    }

    if (estado === 'aprovada') {
        return (
            <tr>
                {comuns}
                <td className={td}>{empresa.responsavel?.user?.nome ?? '—'}</td>
                <td className={cn(td, 'tabular-nums')}>
                    {formatarData(empresa.data_validacao)}
                </td>
                <td className={td}>{empresa.validador?.nome ?? '—'}</td>
            </tr>
        );
    }

    return (
        <tr>
            {comuns}
            <td className={td}>{empresa.responsavel?.user?.nome ?? '—'}</td>
            <td className={td}>
                {empresa.reenviada ? (
                    <Badge className="rounded-full border-transparent bg-[#8CC8E8] px-2.5 text-xs font-medium text-[#0B2E4F]">
                        Reenviada
                    </Badge>
                ) : (
                    <Badge className="rounded-full border-transparent bg-[#D9C800] px-2.5 text-xs font-medium text-[#3A3500]">
                        Pendente
                    </Badge>
                )}
            </td>
            <td className={td}>
                <div className="flex gap-2">
                    <Form
                        {...EmpresaValidacaoController.aprovar.form(
                            empresa.user_id,
                        )}
                        options={{ preserveScroll: true }}
                    >
                        {({ processing }) => (
                            <Button
                                disabled={processing}
                                className="rounded-[4px] bg-[#0A6FC2] px-5 text-white hover:bg-[#085EA6]"
                            >
                                Aprovar
                            </Button>
                        )}
                    </Form>

                    <RejeitarDialog empresa={empresa} />
                </div>
            </td>
        </tr>
    );
}

// a linha amarela por baixo do nome: a rejeição anterior (reenviadas) ou o motivo (rejeitadas)
function Detalhe({ estado, empresa }: { estado: Estado; empresa: Empresa }) {
    if (!empresa.justificacao_rejeicao) {
        return null;
    }

    let texto: string | null = null;

    if (estado === 'pendente' && empresa.reenviada) {
        texto = `Rejeitada a ${formatarData(empresa.data_validacao, true)} · ${empresa.justificacao_rejeicao}`;
    } else if (estado === 'rejeitada') {
        texto = empresa.justificacao_rejeicao;
    }

    if (!texto) {
        return null;
    }

    return (
        <div
            className="max-w-[260px] truncate text-xs text-[#8A7400]"
            title={empresa.justificacao_rejeicao}
        >
            {texto}
        </div>
    );
}

function RejeitarDialog({ empresa }: { empresa: Empresa }) {
    const [open, setOpen] = useState(false);
    const [justificacao, setJustificacao] = useState('');
    const [reenvio, setReenvio] = useState(true);
    const vazia = justificacao.trim() === '';

    const mudarAberto = (aberto: boolean) => {
        setOpen(aberto);

        if (!aberto) {
            setJustificacao('');
            setReenvio(true);
        }
    };

    return (
        <Dialog open={open} onOpenChange={mudarAberto}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    className="rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2] hover:bg-[#0A6FC2]/10 hover:text-[#0A6FC2]"
                >
                    Rejeitar
                </Button>
            </DialogTrigger>

            <DialogContent className="gap-0 bg-white p-7 text-[#1F2937] sm:max-w-[520px]">
                <Form
                    {...EmpresaValidacaoController.rejeitar.form(
                        empresa.user_id,
                    )}
                    options={{ preserveScroll: true }}
                    onSuccess={() => mudarAberto(false)}
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <DialogHeader className="gap-3 text-left">
                                <DialogTitle className="text-2xl font-semibold text-[#0B2E4F]">
                                    Rejeitar empresa
                                </DialogTitle>
                                <DialogDescription className="text-sm text-[#6B7280]">
                                    {empresa.nome} receberá a justificação por
                                    email.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`justificacao-${empresa.user_id}`}
                                    className="text-[13px] font-medium"
                                >
                                    Justificação (obrigatória)
                                </Label>
                                <textarea
                                    id={`justificacao-${empresa.user_id}`}
                                    name="justificacao"
                                    required
                                    rows={4}
                                    value={justificacao}
                                    onChange={(e) =>
                                        setJustificacao(e.target.value)
                                    }
                                    placeholder="Explica o motivo da rejeição…"
                                    aria-invalid={!!errors.justificacao}
                                    className="w-full resize-none rounded-md border border-[#1F2937] bg-white px-3 py-2.5 text-sm outline-none placeholder:text-[#6B7280] focus-visible:border-[#0A6FC2] focus-visible:ring-[3px] focus-visible:ring-[#0A6FC2]/20 aria-invalid:border-destructive"
                                />
                                {vazia && !errors.justificacao && (
                                    <p className="text-xs text-[#1F2937]">
                                        Escreve uma justificação para continuar.
                                    </p>
                                )}
                                <InputError message={errors.justificacao} />
                            </div>

                            <fieldset className="grid gap-3">
                                <legend className="mb-3 text-[13px] font-medium">
                                    Tipo de rejeição
                                </legend>

                                <TipoRejeicao
                                    valor
                                    selecionado={reenvio}
                                    onSelecionar={setReenvio}
                                    titulo="Dados a corrigir"
                                    descricao="A empresa pode corrigir os dados e voltar a pedir a validação."
                                />
                                <TipoRejeicao
                                    valor={false}
                                    selecionado={reenvio}
                                    onSelecionar={setReenvio}
                                    titulo="Rejeição definitiva"
                                    descricao="A empresa não é elegível. Só a coordenação pode reabrir a validação."
                                />
                                <InputError
                                    message={errors.reenvio_permitido}
                                />
                            </fieldset>

                            <div className="flex gap-3">
                                <Button
                                    type="submit"
                                    disabled={vazia || processing}
                                    className="rounded-[4px] bg-[#0A6FC2] px-5 text-white hover:bg-[#085EA6] disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF] disabled:opacity-100"
                                >
                                    Confirmar rejeição
                                </Button>
                                <DialogClose asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2] hover:bg-[#0A6FC2]/10 hover:text-[#0A6FC2]"
                                    >
                                        Cancelar
                                    </Button>
                                </DialogClose>
                            </div>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

function TipoRejeicao({
    valor,
    selecionado,
    onSelecionar,
    titulo,
    descricao,
}: {
    valor: boolean;
    selecionado: boolean;
    onSelecionar: (valor: boolean) => void;
    titulo: string;
    descricao: string;
}) {
    const ativo = valor === selecionado;

    return (
        <label
            className={cn(
                'flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5',
                ativo
                    ? 'border-[#0A6FC2] bg-[#EEF6FD]'
                    : 'border-[#D9DEE5] bg-white hover:bg-[#F7F9FB]',
            )}
        >
            <input
                type="radio"
                name="reenvio_permitido"
                value={valor ? '1' : '0'}
                checked={ativo}
                onChange={() => onSelecionar(valor)}
                className="mt-0.5 size-4 accent-[#0A6FC2]"
            />
            <span className="grid gap-0.5">
                <span className="text-sm font-semibold text-[#0B2E4F]">
                    {titulo}
                </span>
                <span className="text-xs text-[#6B7280]">{descricao}</span>
            </span>
        </label>
    );
}

// 509123465 → 509 123 465
function formatarNif(nif: string) {
    return nif.replace(/(\d{3})(?=\d)/g, '$1 ');
}

// 04/12/2026, ou 04/12 na versão curta
function formatarData(iso: string | null, curta = false) {
    if (!iso) {
        return '—';
    }

    return new Date(iso).toLocaleDateString('pt-PT', {
        day: '2-digit',
        month: '2-digit',
        ...(curta ? {} : { year: 'numeric' }),
    });
}
