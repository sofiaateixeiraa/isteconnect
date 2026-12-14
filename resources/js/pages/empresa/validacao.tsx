import { Head } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';

type Empresa = {
    nome: string;
    nif: string;
    morada: string | null;
    telefone: string | null;
    area_atividade: string | null;
    estado_validacao: 'pendente' | 'rejeitada';
    justificacao_rejeicao: string | null;
    reenvio_permitido: boolean;
    data_validacao: string | null;
    responsavel: { nome: string; email: string } | null;
};

type Props = {
    empresa: Empresa;
};

const EMAIL_COORDENACAO = 'estagios@istec.pt';

// 04/12/2026
function formatarData(data: string) {
    return new Date(data).toLocaleDateString('pt-PT');
}

export default function Validacao({ empresa }: Props) {
    return (
        <>
            <Head title="Validação da conta" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <div>
                    <h1 className="text-[28px] leading-tight font-semibold text-[#0B2E4F]">
                        {empresa.nome}
                    </h1>
                    {empresa.data_validacao && (
                        <p className="mt-1 text-sm text-[#6B7280]">
                            Registo analisado a{' '}
                            {formatarData(empresa.data_validacao)}
                        </p>
                    )}
                </div>

                <section className="flex flex-col gap-4 rounded-lg border border-[#E3E7EC] bg-white p-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-lg font-semibold text-[#0B2E4F]">
                            A tua conta não foi aprovada
                        </h2>
                        <Badge className="rounded-full border border-dashed border-[#6B7280] bg-transparent px-2.5 text-xs font-medium text-[#1F2937]">
                            Rejeitada
                        </Badge>
                    </div>

                    <div className="rounded-md border border-[#E8D44D] bg-[#FFF9DB] px-4 py-3">
                        <p className="text-[13px] font-semibold text-[#8A6D00]">
                            Justificação da coordenação
                        </p>
                        <p className="mt-1 text-sm text-[#1F2937]">
                            {empresa.justificacao_rejeicao}
                        </p>
                    </div>

                    {empresa.reenvio_permitido ? (
                        <PodeReenviar empresa={empresa} />
                    ) : (
                        <div className="rounded-md bg-[#F1F3F5] px-4 py-3 text-sm">
                            <p className="font-semibold text-[#0B2E4F]">
                                Esta decisão é definitiva.
                            </p>
                            <p className="mt-1 text-[#1F2937]">
                                Não é possível reenviar o registo. Se a situação
                                da empresa mudar, contacta{' '}
                                <a
                                    href={`mailto:${EMAIL_COORDENACAO}`}
                                    className="text-[#0A6FC2] underline-offset-2 hover:underline"
                                >
                                    {EMAIL_COORDENACAO}
                                </a>{' '}
                                para pedires que a validação seja reaberta.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

// E-1b: por agora mostra os dados enviados, o formulário para os corrigir vem a seguir
function PodeReenviar({ empresa }: { empresa: Empresa }) {
    const dados: [string, string | null][] = [
        ['Nome', empresa.nome],
        ['NIF', empresa.nif],
        ['Área de atividade', empresa.area_atividade],
        ['Morada', empresa.morada],
        ['Telefone', empresa.telefone],
        [
            'Responsável',
            empresa.responsavel
                ? `${empresa.responsavel.nome} · ${empresa.responsavel.email}`
                : null,
        ],
    ];

    return (
        <>
            <p className="text-sm text-[#1F2937]">
                Podes corrigir os dados da empresa e voltar a pedir a validação.
            </p>

            <dl className="grid grid-cols-[minmax(0,160px)_minmax(0,1fr)] gap-x-6 gap-y-2 rounded-md bg-[#F1F3F5] px-4 py-3 text-sm">
                {dados.map(([rotulo, valor]) => (
                    <div key={rotulo} className="contents">
                        <dt className="text-[#6B7280]">{rotulo}</dt>
                        <dd className="text-[#1F2937]">{valor || '—'}</dd>
                    </div>
                ))}
            </dl>
        </>
    );
}
