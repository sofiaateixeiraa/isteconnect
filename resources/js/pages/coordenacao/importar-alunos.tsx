import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import ImportacaoAlunosController from '@/actions/App/Http/Controllers/Coordenacao/ImportacaoAlunosController';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { index as utilizadoresIndex } from '@/routes/coordenacao/utilizadores';

type Linha = {
    linha: number;
    numero: string;
    nome: string;
    email: string;
    curso: string;
    ano: string;
    erros: string[];
};

type Props = {
    ficheiro: string | null;
    linhas: Linha[];
    siglas: string[];
    maxLinhas: number;
};

const botaoPrincipal =
    'h-11 rounded-[4px] bg-[#0A6FC2] px-5 text-white hover:bg-[#085EA6]';
const botaoContorno =
    'h-11 rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2] hover:bg-[#0A6FC2]/10 hover:text-[#0A6FC2]';
const th = 'px-4 py-3.5 font-semibold';
const td = 'px-4 py-3 align-top';

export default function ImportarAlunos({
    ficheiro,
    linhas,
    siglas,
    maxLinhas,
}: Props) {
    return (
        <>
            <Head title="Importar alunos" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <header className="space-y-2">
                    <Link
                        href={utilizadoresIndex({ query: { tipo: 'aluno' } })}
                        className="inline-flex items-center gap-1.5 text-sm text-[#0A6FC2] hover:underline"
                    >
                        <ArrowLeft className="size-4" />
                        Utilizadores
                    </Link>
                    <div className="space-y-0.5">
                        <h1 className="text-[28px] font-semibold text-[#0B2E4F]">
                            Importar alunos
                        </h1>
                        <p className="text-sm text-[#6B7280]">
                            Cria várias contas de uma vez a partir de um
                            ficheiro CSV. Cada aluno recebe um convite por email
                            para definir a palavra-passe.
                        </p>
                    </div>
                </header>

                {ficheiro ? (
                    <Verificacao ficheiro={ficheiro} linhas={linhas} />
                ) : (
                    <EscolherFicheiro siglas={siglas} maxLinhas={maxLinhas} />
                )}
            </div>
        </>
    );
}

function EscolherFicheiro({
    siglas,
    maxLinhas,
}: {
    siglas: string[];
    maxLinhas: number;
}) {
    return (
        <section className="grid gap-6 rounded-md border border-[#D9DEE5] bg-white px-7 py-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="min-w-0 space-y-4 text-sm text-[#1F2937]">
                <h2 className="text-lg font-semibold text-[#0B2E4F]">
                    Formato do ficheiro
                </h2>
                <p>
                    Uma linha por aluno, com estas colunas por esta ordem. A
                    primeira linha pode ser o cabeçalho. O separador pode ser
                    vírgula ou ponto e vírgula.
                </p>
                <pre className="overflow-x-auto rounded-md bg-[#F1F3F5] px-4 py-3 text-[13px] leading-6">
                    {`numero;nome;email;curso;ano
2026001;Ana Silva;ana.silva@my.istec.pt;DS;1
2026002;Bruno Costa;bruno.costa@my.istec.pt;CS;2`}
                </pre>
                <ul className="list-disc space-y-1 pl-5 text-[#4B5563]">
                    <li>
                        <strong className="font-medium text-[#1F2937]">
                            curso
                        </strong>{' '}
                        é a sigla:{' '}
                        {siglas.length > 0
                            ? siglas.join(', ')
                            : 'ainda não há cursos com sigla'}
                        .
                    </li>
                    <li>
                        <strong className="font-medium text-[#1F2937]">
                            ano
                        </strong>{' '}
                        é 1 ou 2.
                    </li>
                    <li>No máximo {maxLinhas} alunos por ficheiro.</li>
                </ul>
            </div>

            <Form
                {...ImportacaoAlunosController.verificar.form()}
                className="flex flex-col justify-center gap-4 rounded-md border border-dashed border-[#9CA3AF] bg-[#F7F9FB] px-6 py-8"
            >
                {({ processing, errors }) => (
                    <>
                        <label
                            htmlFor="ficheiro"
                            className="text-sm font-medium text-[#0B2E4F]"
                        >
                            Ficheiro CSV
                        </label>
                        <input
                            id="ficheiro"
                            name="ficheiro"
                            type="file"
                            accept=".csv,text/csv"
                            required
                            aria-invalid={!!errors.ficheiro}
                            className="text-sm text-[#1F2937] file:mr-4 file:rounded-[4px] file:border file:border-[#0A6FC2] file:bg-white file:px-4 file:py-2 file:text-sm file:font-medium file:text-[#0A6FC2] hover:file:bg-[#0A6FC2]/10"
                        />
                        <InputError message={errors.ficheiro} />
                        <div>
                            <Button
                                type="submit"
                                disabled={processing}
                                className={botaoPrincipal}
                            >
                                Verificar ficheiro
                            </Button>
                        </div>
                        <p className="text-xs text-[#6B7280]">
                            Ainda não se cria nada: primeiro vês o resultado
                            da verificação de cada linha.
                        </p>
                    </>
                )}
            </Form>
        </section>
    );
}

function Verificacao({
    ficheiro,
    linhas,
}: {
    ficheiro: string;
    linhas: Linha[];
}) {
    const validas = linhas.filter((linha) => linha.erros.length === 0).length;
    const comErros = linhas.length - validas;

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#D9DEE5] bg-white px-6 py-5">
                <div className="space-y-1">
                    <div className="text-sm text-[#6B7280]">{ficheiro}</div>
                    <div className="text-[15px] text-[#1F2937]">
                        <strong className="font-semibold">{validas}</strong>{' '}
                        {validas === 1 ? 'linha pronta' : 'linhas prontas'} a
                        importar
                        {comErros > 0 && (
                            <>
                                {' · '}
                                <strong className="font-semibold text-[#B42318]">
                                    {comErros}
                                </strong>{' '}
                                com erros{' '}
                                {comErros === 1 ? 'fica' : 'ficam'} de fora
                            </>
                        )}
                    </div>
                </div>

                <div className="flex gap-3">
                    <Form {...ImportacaoAlunosController.limpar.form()}>
                        {({ processing }) => (
                            <Button
                                type="submit"
                                variant="outline"
                                disabled={processing}
                                className={botaoContorno}
                            >
                                Escolher outro ficheiro
                            </Button>
                        )}
                    </Form>
                    <Form {...ImportacaoAlunosController.importar.form()}>
                        {({ processing }) => (
                            <Button
                                type="submit"
                                disabled={processing || validas === 0}
                                className={cn(
                                    botaoPrincipal,
                                    'disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF] disabled:opacity-100',
                                )}
                            >
                                {validas === 1
                                    ? 'Importar 1 aluno'
                                    : `Importar ${validas} alunos`}
                            </Button>
                        )}
                    </Form>
                </div>
            </div>

            <div className="overflow-x-auto rounded-md border border-[#D9DEE5] bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="bg-[#7FA9C5] text-[13px] text-[#0B2E4F]">
                        <tr>
                            <th className={th}>Linha</th>
                            <th className={th}>Número</th>
                            <th className={th}>Nome</th>
                            <th className={th}>Email</th>
                            <th className={th}>Curso</th>
                            <th className={th}>Ano</th>
                            <th className={cn(th, 'min-w-[260px]')}>
                                Verificação
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3E7EC] text-[#1F2937]">
                        {linhas.map((linha) => {
                            const ok = linha.erros.length === 0;

                            return (
                                <tr
                                    key={linha.linha}
                                    className={cn(!ok && 'bg-[#FEF3F2]')}
                                >
                                    <td
                                        className={cn(
                                            td,
                                            'text-[#6B7280] tabular-nums',
                                        )}
                                    >
                                        {linha.linha}
                                    </td>
                                    <td className={cn(td, 'tabular-nums')}>
                                        {linha.numero || '—'}
                                    </td>
                                    <td className={td}>
                                        {linha.nome || '—'}
                                    </td>
                                    <td className={td}>
                                        {linha.email || '—'}
                                    </td>
                                    <td className={td}>
                                        {linha.curso || '—'}
                                    </td>
                                    <td className={cn(td, 'tabular-nums')}>
                                        {linha.ano || '—'}
                                    </td>
                                    <td className={td}>
                                        {ok ? (
                                            <Badge className="rounded-full border-transparent bg-[#8CC8E8] px-2.5 text-xs font-medium text-[#0B2E4F]">
                                                Pronta
                                            </Badge>
                                        ) : (
                                            <ul className="space-y-0.5 text-[13px] text-[#B42318]">
                                                {linha.erros.map((erro) => (
                                                    <li key={erro}>{erro}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <p className="text-[13px] text-[#6B7280]">
                As linhas com erros não são importadas. Corrige-as no ficheiro e
                volta a importá-lo: os alunos que já foram criados aparecem como
                repetidos e ficam de fora.
            </p>
        </>
    );
}
