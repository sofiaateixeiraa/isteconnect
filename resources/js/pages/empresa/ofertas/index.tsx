import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import OfertaController from '@/actions/App/Http/Controllers/Empresa/OfertaController';
import { EstadoOferta } from '@/components/estado-oferta';
import type { Estado } from '@/components/estado-oferta';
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
import { cn } from '@/lib/utils';
import { create, edit } from '@/routes/empresa/ofertas';

type Oferta = {
    id: number;
    titulo: string;
    monitor: string | null;
    estado: Estado;
    vagas: number;
    vagas_ocupadas: number;
    candidaturas: number;
    proposta_monitor: boolean;
};

type Props = {
    ofertas: Oferta[];
};

const th = 'px-4 py-3.5 font-semibold';
const td = 'px-4 py-3.5';
const botaoPrincipal =
    'rounded-[4px] bg-[#0A6FC2] px-5 text-white hover:bg-[#085EA6]';
const botaoContorno =
    'rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2] hover:bg-[#0A6FC2]/10 hover:text-[#0A6FC2]';

export default function Ofertas({ ofertas }: Props) {
    return (
        <>
            <Head title="Ofertas" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <header className="flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                        <h1 className="text-[28px] font-semibold text-[#0B2E4F]">
                            Ofertas
                        </h1>
                        <p className="text-sm text-[#6B7280]">
                            {ofertas.length === 1
                                ? '1 oferta'
                                : `${ofertas.length} ofertas`}{' '}
                            · de todos os monitores da empresa
                        </p>
                    </div>

                    <Button asChild className={botaoPrincipal}>
                        <Link href={create()}>Criar oferta</Link>
                    </Button>
                </header>

                <div className="overflow-x-auto rounded-md border border-[#D9DEE5] bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#7FA9C5] text-[13px] text-[#0B2E4F]">
                            <tr>
                                <th className={th}>Oferta</th>
                                <th className={th}>Monitor</th>
                                <th className={th}>Estado</th>
                                <th className={th}>Vagas</th>
                                <th className={th}>Candidaturas</th>
                                <th className={th}>Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E3E7EC] text-[#1F2937]">
                            {ofertas.map((oferta) => (
                                <OfertaRow key={oferta.id} oferta={oferta} />
                            ))}

                            {ofertas.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-[#6B7280]"
                                    >
                                        Ainda não há ofertas.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <p className="text-[13px] text-[#6B7280]">
                    Os monitores propõem ofertas em rascunho e só a empresa as
                    publica. Uma oferta com candidaturas não pode ser removida,
                    só encerrada.
                </p>
            </div>
        </>
    );
}

function OfertaRow({ oferta }: { oferta: Oferta }) {
    const rascunho = oferta.estado === 'rascunho';
    const publicada = oferta.estado === 'publicada';

    return (
        <tr>
            <td className={td}>
                <div>{oferta.titulo}</div>
                {rascunho && oferta.proposta_monitor && (
                    <div className="text-xs text-[#6B7280]">
                        Proposta do monitor · por publicar
                    </div>
                )}
            </td>
            <td className={td}>{oferta.monitor ?? '—'}</td>
            <td className={td}>
                <EstadoOferta estado={oferta.estado} />
            </td>
            <td
                className={cn(td, 'tabular-nums')}
                title={`${oferta.vagas_ocupadas} de ${oferta.vagas} vagas ocupadas`}
            >
                {oferta.vagas_ocupadas}/{oferta.vagas}
            </td>
            <td className={cn(td, 'tabular-nums')}>{oferta.candidaturas}</td>
            <td className={td}>
                <div className="flex gap-2">
                    {rascunho && (
                        <Form
                            {...OfertaController.publicar.form(oferta.id)}
                            options={{ preserveScroll: true }}
                        >
                            {({ processing }) => (
                                <Button
                                    disabled={processing}
                                    className={botaoPrincipal}
                                >
                                    Publicar
                                </Button>
                            )}
                        </Form>
                    )}

                    {(rascunho || publicada) && (
                        <Button
                            asChild
                            variant="outline"
                            className={botaoContorno}
                        >
                            <Link href={edit(oferta.id)}>Editar</Link>
                        </Button>
                    )}

                    {publicada && (
                        <ConfirmarDialog
                            botao="Encerrar"
                            titulo="Encerrar oferta"
                            descricao={`A oferta ${oferta.titulo} deixa de aceitar candidaturas e não pode voltar a ser publicada. As candidaturas que já recebeste mantêm-se.`}
                            form={OfertaController.encerrar.form(oferta.id)}
                        />
                    )}

                    {oferta.candidaturas === 0 && (
                        <ConfirmarDialog
                            botao="Remover"
                            titulo="Remover oferta"
                            descricao={`A oferta ${oferta.titulo} é apagada e não pode ser recuperada.`}
                            form={OfertaController.destroy.form(oferta.id)}
                        />
                    )}
                </div>
            </td>
        </tr>
    );
}

// encerrar e remover não se podem desfazer, por isso pedem confirmação
function ConfirmarDialog({
    botao,
    titulo,
    descricao,
    form,
}: {
    botao: string;
    titulo: string;
    descricao: string;
    form: { action: string; method: 'get' | 'post' };
}) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className={botaoContorno}>
                    {botao}
                </Button>
            </DialogTrigger>

            <DialogContent className="gap-0 bg-white p-7 text-[#1F2937] sm:max-w-[520px]">
                <Form
                    {...form}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setOpen(false)}
                    className="flex flex-col gap-5"
                >
                    {({ processing }) => (
                        <>
                            <DialogHeader className="gap-3 text-left">
                                <DialogTitle className="text-2xl font-semibold text-[#0B2E4F]">
                                    {titulo}
                                </DialogTitle>
                                <DialogDescription className="text-sm text-[#6B7280]">
                                    {descricao}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex gap-3">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className={botaoPrincipal}
                                >
                                    {titulo}
                                </Button>
                                <DialogClose asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className={botaoContorno}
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
