import { Head, Link } from '@inertiajs/react';
import { EstadoOferta } from '@/components/estado-oferta';
import type { Estado } from '@/components/estado-oferta';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { create, edit, index as ofertasIndex } from '@/routes/empresa/ofertas';

type Candidatura = {
    id: number;
    aluno: string | null;
    oferta: string | null;
    estado: 'submetida' | 'em_analise' | 'aceite_empresa';
    data_candidatura: string;
    data_aceitacao_empresa: string | null;
    prazo_resposta: string | null;
};

type Rascunho = {
    id: number;
    titulo: string;
    created_at: string;
    proposta_monitor: boolean;
};

type Oferta = {
    id: number;
    titulo: string;
    estado: Estado;
    monitor: string | null;
    candidaturas: number;
};

type Props = {
    empresa: string;
    totais: {
        monitoresAtivos: number;
        ofertasPublicadas: number;
        candidaturasPorAnalisar: number;
        estagiariosEmCurso: number;
    };
    candidaturas: Candidatura[];
    rascunhos: Rascunho[];
    ofertas: Oferta[];
};

// 01/12
function diaMes(data: string) {
    return new Date(data).toLocaleDateString('pt-PT', {
        day: '2-digit',
        month: '2-digit',
    });
}

// hoje, há 1 dia, há 9 dias
function haDias(data: string) {
    const dias = Math.floor((Date.now() - new Date(data).getTime()) / 86400000);

    if (dias <= 0) {
        return 'hoje';
    }

    return dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
}

function detalheCandidatura(candidatura: Candidatura) {
    if (
        candidatura.estado === 'aceite_empresa' &&
        candidatura.data_aceitacao_empresa &&
        candidatura.prazo_resposta
    ) {
        return `Aceite a ${diaMes(candidatura.data_aceitacao_empresa)} · resposta do aluno até ${diaMes(candidatura.prazo_resposta)}`;
    }

    return `Candidatura submetida ${haDias(candidatura.data_candidatura)}`;
}

function detalheOferta(oferta: Oferta) {
    const candidaturas =
        oferta.candidaturas === 1
            ? '1 candidatura'
            : `${oferta.candidaturas} candidaturas`;

    return `${oferta.monitor ?? 'Sem monitor'} · ${candidaturas}`;
}

export default function Dashboard({
    empresa,
    totais,
    candidaturas,
    rascunhos,
    ofertas,
}: Props) {
    const cartoes = [
        { valor: totais.monitoresAtivos, legenda: 'Monitores ativos' },
        { valor: totais.ofertasPublicadas, legenda: 'Ofertas publicadas' },
        {
            valor: totais.candidaturasPorAnalisar,
            legenda: 'Candidaturas por analisar',
        },
        { valor: totais.estagiariosEmCurso, legenda: 'Estagiários em curso' },
    ];

    return (
        <>
            <Head title="Início" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <header className="flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                        <h1 className="text-[28px] font-semibold text-[#0B2E4F]">
                            {empresa}
                        </h1>
                        <p className="text-sm text-[#6B7280]">
                            Empresa aprovada pela coordenação
                        </p>
                    </div>

                    <Button
                        asChild
                        variant="outline"
                        className="rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2] hover:bg-[#0A6FC2]/10 hover:text-[#0A6FC2]"
                    >
                        <Link href={create()}>Criar oferta</Link>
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

                <div className="grid items-start gap-5 lg:grid-cols-2">
                    <Painel
                        titulo="Precisa da tua atenção"
                        vazio="Não há nada à tua espera."
                    >
                        {[
                            ...candidaturas.map((candidatura) => (
                                <Linha
                                    key={`candidatura-${candidatura.id}`}
                                    titulo={`${candidatura.aluno} · ${candidatura.oferta}`}
                                    detalhe={detalheCandidatura(candidatura)}
                                >
                                    {candidatura.estado === 'aceite_empresa' ? (
                                        <Badge className="rounded-full border-transparent bg-[#8CC8E8] px-2.5 text-xs font-medium text-[#0B2E4F]">
                                            À espera do aluno
                                        </Badge>
                                    ) : (
                                        <Badge className="rounded-full border-transparent bg-[#D9C800] px-2.5 text-xs font-medium text-[#3A3500]">
                                            Por analisar
                                        </Badge>
                                    )}
                                </Linha>
                            )),
                            ...rascunhos.map((rascunho) => (
                                <Linha
                                    key={`rascunho-${rascunho.id}`}
                                    titulo={rascunho.titulo}
                                    href={edit(rascunho.id).url}
                                    detalhe={
                                        rascunho.proposta_monitor
                                            ? `Proposta do monitor a ${diaMes(rascunho.created_at)}, por publicar`
                                            : `Oferta em rascunho desde ${diaMes(rascunho.created_at)}`
                                    }
                                >
                                    <EstadoOferta estado="rascunho" />
                                </Linha>
                            )),
                        ]}
                    </Painel>

                    <Painel
                        titulo="Ofertas da empresa"
                        acao={
                            <Link
                                href={ofertasIndex()}
                                className="text-sm font-medium text-[#0A6FC2] hover:underline"
                            >
                                Ver todas
                            </Link>
                        }
                        vazio="Ainda não criaste nenhuma oferta."
                    >
                        {ofertas.map((oferta) => (
                            <Linha
                                key={oferta.id}
                                titulo={oferta.titulo}
                                detalhe={detalheOferta(oferta)}
                            >
                                <EstadoOferta estado={oferta.estado} />
                            </Linha>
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

function Linha({
    titulo,
    detalhe,
    href,
    children,
}: {
    titulo: string;
    detalhe: string;
    href?: string;
    children: React.ReactNode;
}) {
    return (
        <li className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#1F2937]">
                    {href ? (
                        <Link href={href} className="hover:underline">
                            {titulo}
                        </Link>
                    ) : (
                        titulo
                    )}
                </p>
                <p className="truncate text-xs text-[#6B7280]">{detalhe}</p>
            </div>
            {children}
        </li>
    );
}
