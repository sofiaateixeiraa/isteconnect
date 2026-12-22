import { Form, Head } from '@inertiajs/react';
import ValidacaoController from '@/actions/App/Http/Controllers/Empresa/ValidacaoController';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

type Empresa = {
    nome: string;
    nif: string;
    morada: string | null;
    telefone: string | null;
    area_atividade: string | null;
    estado_validacao: 'pendente' | 'rejeitada';
    justificacao_rejeicao: string | null;
    reenvio_permitido: boolean;
    data_registo: string | null;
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

// 509123465 → 509 123 465
function formatarNif(nif: string) {
    return nif.replace(/(\d{3})(?=\d)/g, '$1 ');
}

export default function Validacao({ empresa }: Props) {
    const pendente = empresa.estado_validacao === 'pendente';
    const data = pendente ? empresa.data_registo : empresa.data_validacao;

    return (
        <>
            <Head title="Validação da conta" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <div>
                    <h1 className="text-[28px] leading-tight font-semibold text-[#0B2E4F]">
                        {empresa.nome}
                    </h1>
                    {data && (
                        <p className="mt-1 text-sm text-[#6B7280]">
                            {pendente
                                ? 'Registo submetido a'
                                : 'Registo analisado a'}{' '}
                            {formatarData(data)}
                        </p>
                    )}
                </div>

                <section className="flex flex-col gap-4 rounded-lg border border-[#E3E7EC] bg-white p-6">
                    {pendente ? (
                        <Pendente empresa={empresa} />
                    ) : (
                        <Rejeitada empresa={empresa} />
                    )}
                </section>
            </div>
        </>
    );
}

// E-1: o que a empresa vê depois de reenviar os dados
function Pendente({ empresa }: { empresa: Empresa }) {
    const dados: [string, string | null][] = [
        ['Nome', empresa.nome],
        ['NIF', formatarNif(empresa.nif)],
        ['Área de atividade', empresa.area_atividade],
        ['Telefone', empresa.telefone],
        ['Morada', empresa.morada],
        [
            'Responsável',
            empresa.responsavel
                ? `${empresa.responsavel.nome} · ${empresa.responsavel.email}`
                : null,
        ],
    ];

    return (
        <>
            <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-semibold text-[#0B2E4F]">
                    A tua conta está em validação
                </h2>
                <Badge className="rounded-full border-transparent bg-[#D9C800] px-2.5 text-xs font-medium text-[#3A3500]">
                    Pendente
                </Badge>
            </div>

            <p className="text-sm text-[#1F2937]">
                A coordenação de estágios do ISTEC está a confirmar os dados da
                empresa. Recebes um email assim que a conta for aprovada. Até lá
                não podes publicar ofertas nem adicionar monitores.
            </p>

            <dl className="grid grid-cols-[minmax(0,160px)_minmax(0,1fr)] gap-x-6 gap-y-2 rounded-md bg-[#F1F3F5] px-4 py-3 text-sm">
                {dados.map(([rotulo, valor]) => (
                    <div key={rotulo} className="contents">
                        <dt className="text-[#6B7280]">{rotulo}</dt>
                        <dd className="font-medium break-words text-[#1F2937]">
                            {valor || '—'}
                        </dd>
                    </div>
                ))}
            </dl>

            <p className="text-[13px] text-[#6B7280]">
                Enganaste-te num dado? Contacta <EmailCoordenacao />. Se a conta
                for rejeitada, podes corrigir os dados e voltar a enviar.
            </p>
        </>
    );
}

function Rejeitada({ empresa }: { empresa: Empresa }) {
    return (
        <>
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
                <FormularioReenvio empresa={empresa} />
            ) : (
                <div className="rounded-md bg-[#F1F3F5] px-4 py-3 text-sm">
                    <p className="font-semibold text-[#0B2E4F]">
                        Esta decisão é definitiva.
                    </p>
                    <p className="mt-1 text-[#1F2937]">
                        Não é possível reenviar o registo. Se a situação da
                        empresa mudar, contacta <EmailCoordenacao /> para
                        pedires que a validação seja reaberta.
                    </p>
                </div>
            )}
        </>
    );
}

// E-1b: corrigir os dados e voltar a pedir a validação
function FormularioReenvio({ empresa }: { empresa: Empresa }) {
    return (
        <Form
            {...ValidacaoController.reenviar.form()}
            options={{ preserveScroll: true }}
            disableWhileProcessing
            className="flex flex-col gap-4"
        >
            {({ processing, errors }) => (
                <>
                    <p className="text-sm text-[#1F2937]">
                        Corrige os dados abaixo e reenvia. A conta volta a ficar
                        pendente até a coordenação a analisar.
                    </p>

                    <div className="grid gap-4 md:grid-cols-2">
                        <Campo
                            nome="nome"
                            titulo="Nome legal da empresa"
                            valor={empresa.nome}
                            erro={errors.nome}
                            required
                            maxLength={150}
                            autoComplete="organization"
                        />
                        <Campo
                            nome="nif"
                            titulo="NIF"
                            valor={formatarNif(empresa.nif)}
                            erro={errors.nif}
                            required
                            inputMode="numeric"
                            autoComplete="off"
                        />
                        <Campo
                            nome="area_atividade"
                            titulo="Área de atividade"
                            valor={empresa.area_atividade}
                            erro={errors.area_atividade}
                            required
                            maxLength={100}
                            autoComplete="off"
                        />
                        <Campo
                            nome="telefone"
                            titulo="Telefone (opcional)"
                            valor={empresa.telefone}
                            erro={errors.telefone}
                            type="tel"
                            maxLength={20}
                            autoComplete="tel"
                            placeholder="220 000 000"
                        />
                        <Campo
                            nome="morada"
                            titulo="Morada"
                            valor={empresa.morada}
                            erro={errors.morada}
                            required
                            maxLength={255}
                            autoComplete="street-address"
                            className="md:col-span-2"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="rounded-[4px] bg-[#0A6FC2] px-5 text-white hover:bg-[#085EA6]"
                        >
                            {processing && <Spinner />}
                            Reenviar para validação
                        </Button>
                        <p className="text-[13px] text-[#6B7280]">
                            Podes reenviar sempre que corrigires os dados.
                        </p>
                    </div>
                </>
            )}
        </Form>
    );
}

function Campo({
    nome,
    titulo,
    valor,
    erro,
    className,
    ...props
}: {
    nome: string;
    titulo: string;
    valor: string | null;
    erro?: string;
} & React.ComponentProps<typeof Input>) {
    return (
        <div className={cn('grid content-start gap-2', className)}>
            <Label htmlFor={nome} className="text-[13px] font-medium">
                {titulo}
            </Label>
            <Input
                id={nome}
                name={nome}
                defaultValue={valor ?? ''}
                aria-invalid={!!erro}
                aria-describedby={erro ? `${nome}-erro` : undefined}
                className="h-11 rounded-md border-[#9CA3AF] bg-white px-3 text-[15px] text-[#1F2937] shadow-none focus-visible:border-[#0A6FC2] focus-visible:ring-[#0A6FC2]/20"
                {...props}
            />
            <InputError id={`${nome}-erro`} message={erro} />
        </div>
    );
}

function EmailCoordenacao() {
    return (
        <a
            href={`mailto:${EMAIL_COORDENACAO}`}
            className="text-[#0A6FC2] underline-offset-2 hover:underline"
        >
            {EMAIL_COORDENACAO}
        </a>
    );
}
