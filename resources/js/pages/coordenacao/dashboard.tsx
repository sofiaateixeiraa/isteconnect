import { Head, Link, usePage } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { index as empresasIndex } from '@/routes/coordenacao/empresas';

type Totais = {
    empresasPendentes: number;
    ofertasPublicadas: number;
    candidaturas: number;
    colocacoes: number;
};

type EmpresaPendente = {
    user_id: number;
    nome: string;
    area_atividade: string | null;
    user: { id: number; created_at: string | null } | null;
};

type EmpresaValidada = {
    user_id: number;
    nome: string;
    estado_validacao: 'aprovada' | 'rejeitada';
    justificacao_rejeicao: string | null;
    data_validacao: string;
};

type Linha = {
    id: number;
    nome: string;
    detalhe: string;
};

type Props = {
    totais: Totais;
    pendentes: EmpresaPendente[];
    atividade: EmpresaValidada[];
};

// 01/12
function diaMes(data: string) {
    return new Date(data).toLocaleDateString('pt-PT', {
        day: '2-digit',
        month: '2-digit',
    });
}

function linhaPendente(empresa: EmpresaPendente): Linha {
    const registada = empresa.user?.created_at
        ? `registada a ${diaMes(empresa.user.created_at)}`
        : null;

    return {
        id: empresa.user_id,
        nome: empresa.nome,
        detalhe: [empresa.area_atividade, registada]
            .filter(Boolean)
            .join(' · '),
    };
}

function linhaValidada(empresa: EmpresaValidada): Linha {
    return {
        id: empresa.user_id,
        nome: empresa.nome,
        detalhe:
            empresa.estado_validacao === 'rejeitada'
                ? (empresa.justificacao_rejeicao ?? '')
                : `Aprovada a ${diaMes(empresa.data_validacao)}`,
    };
}

// o ano letivo começa em setembro
function anoLetivo(hoje = new Date()) {
    const ano = hoje.getFullYear();
    const inicio = hoje.getMonth() >= 8 ? ano : ano - 1;

    return `${inicio}/${String(inicio + 1).slice(-2)}`;
}

export default function Dashboard({ totais, pendentes, atividade }: Props) {
    const { auth } = usePage().props;
    const primeiroNome = auth.user?.nome.split(' ')[0];

    const cartoes = [
        { valor: totais.empresasPendentes, legenda: 'Empresas por aprovar' },
        { valor: totais.ofertasPublicadas, legenda: 'Ofertas publicadas' },
        { valor: totais.candidaturas, legenda: 'Candidaturas' },
        { valor: totais.colocacoes, legenda: 'Colocações' },
    ];

    return (
        <>
            <Head title="Início" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <header className="flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                        <h1 className="text-[28px] font-semibold text-[#0B2E4F]">
                            Olá, {primeiroNome}
                        </h1>
                        <p className="text-sm text-[#6B7280]">
                            Coordenação de estágios · ano letivo {anoLetivo()}
                        </p>
                    </div>

                    {/* ainda não há página de relatórios */}
                    <Button
                        variant="outline"
                        disabled
                        title="Brevemente"
                        className="rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2]"
                    >
                        Ver relatórios
                    </Button>
                </header>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {cartoes.map((cartao) => (
                        <div
                            key={cartao.legenda}
                            className="rounded-md border border-[#D9DEE5] bg-white px-5 py-4"
                        >
                            <p className="text-[28px] font-semibold text-[#0B2E4F] tabular-nums">
                                {cartao.valor}
                            </p>
                            <p className="text-sm text-[#6B7280]">
                                {cartao.legenda}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    <Painel
                        titulo="Empresas por aprovar"
                        acao={
                            <Link
                                href={empresasIndex()}
                                className="text-sm font-medium text-[#0A6FC2] hover:underline"
                            >
                                Ver todas
                            </Link>
                        }
                        vazio="Não há empresas a aguardar aprovação."
                    >
                        {pendentes.map((empresa) => (
                            <LinhaPainel
                                key={empresa.user_id}
                                linha={linhaPendente(empresa)}
                            >
                                <Badge className="rounded-full border-transparent bg-[#D9C800] px-2.5 text-xs font-medium text-[#3A3500]">
                                    Pendente
                                </Badge>
                            </LinhaPainel>
                        ))}
                    </Painel>

                    <Painel
                        titulo="Atividade recente"
                        vazio="Ainda não foi validada nenhuma empresa."
                    >
                        {atividade.map((empresa) => (
                            <LinhaPainel
                                key={empresa.user_id}
                                linha={linhaValidada(empresa)}
                            >
                                <Badge
                                    className={cn(
                                        'rounded-full px-2.5 text-xs font-medium',
                                        empresa.estado_validacao === 'aprovada'
                                            ? 'border-transparent bg-[#0A6FC2] text-white'
                                            : 'border-dashed border-[#6B7280] bg-white text-[#1F2937]',
                                    )}
                                >
                                    {empresa.estado_validacao === 'aprovada'
                                        ? 'Aprovada'
                                        : 'Rejeitada'}
                                </Badge>
                            </LinhaPainel>
                        ))}
                    </Painel>
                </div>
            </div>
        </>
    );
}

function Painel({
    titulo,
    acao,
    vazio,
    children,
}: {
    titulo: string;
    acao?: React.ReactNode;
    vazio: string;
    children: React.ReactNode[];
}) {
    return (
        <section className="rounded-md border border-[#D9DEE5] bg-white px-5 py-4">
            <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#0B2E4F]">
                    {titulo}
                </h2>
                {acao}
            </div>

            {children.length > 0 ? (
                <ul className="divide-y divide-[#E3E7EC]">{children}</ul>
            ) : (
                <p className="py-6 text-center text-sm text-[#6B7280]">
                    {vazio}
                </p>
            )}
        </section>
    );
}

function LinhaPainel({
    linha,
    children,
}: {
    linha: Linha;
    children: React.ReactNode;
}) {
    return (
        <li className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#1F2937]">
                    {linha.nome}
                </p>
                {linha.detalhe && (
                    <p className="truncate text-xs text-[#6B7280]">
                        {linha.detalhe}
                    </p>
                )}
            </div>
            {children}
        </li>
    );
}
