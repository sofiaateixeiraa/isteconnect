import { Head, Link } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { index as utilizadoresIndex } from '@/routes/coordenacao/utilizadores';

type Tipo = 'aluno' | 'professor' | 'coordenacao' | 'monitor';

type Utilizador = {
    id: number;
    nome: string;
    email: string;
    roles: string[];
    desativado_em: string | null;
    numero: string | null;
    curso: string | null;
    ano: number | null;
    departamento: string | null;
    empresa: string | null;
    cargo: string | null;
};

type Props = {
    tipo: Tipo;
    utilizadores: Utilizador[];
    totais: Record<Tipo, number>;
};

type Coluna = {
    titulo: string;
    valor: (utilizador: Utilizador) => React.ReactNode;
    numerica?: boolean;
};

const separadores: { tipo: Tipo; titulo: string }[] = [
    { tipo: 'aluno', titulo: 'Alunos' },
    { tipo: 'professor', titulo: 'Professores' },
    { tipo: 'coordenacao', titulo: 'Coordenação' },
    { tipo: 'monitor', titulo: 'Monitores' },
];

// as colunas entre o nome e o estado mudam com o separador
const colunas: Record<Tipo, Coluna[]> = {
    aluno: [
        { titulo: 'Número', valor: (u) => u.numero, numerica: true },
        { titulo: 'Curso', valor: (u) => u.curso },
        { titulo: 'Ano', valor: (u) => u.ano && `${u.ano}.º`, numerica: true },
    ],
    professor: [
        { titulo: 'Departamento', valor: (u) => u.departamento },
        {
            titulo: 'Também na coordenação',
            valor: (u) => (u.roles.includes('coordenacao') ? 'Sim' : 'Não'),
        },
    ],
    coordenacao: [{ titulo: 'Departamento', valor: (u) => u.departamento }],
    monitor: [
        { titulo: 'Empresa', valor: (u) => u.empresa },
        { titulo: 'Cargo', valor: (u) => u.cargo },
    ],
};

const notas: Record<Tipo, string> = {
    aluno: 'Uma conta desativada deixa de poder entrar na plataforma.',
    professor:
        'Os professores que também são da coordenação aparecem nos dois separadores.',
    coordenacao:
        'Os utilizadores da coordenação que também são professores aparecem nos dois separadores.',
    monitor:
        'Quando o monitor de uma oferta está desativado, os novos estágios dessa oferta ficam sem monitor.',
};

const vazio: Record<Tipo, string> = {
    aluno: 'Ainda não há alunos.',
    professor: 'Ainda não há professores.',
    coordenacao: 'Ainda não há utilizadores da coordenação.',
    monitor: 'Ainda não há monitores.',
};

const th = 'px-4 py-3.5 font-semibold';
const td = 'px-4 py-3.5';

export default function Utilizadores({ tipo, utilizadores, totais }: Props) {
    const extra = colunas[tipo];

    return (
        <>
            <Head title="Utilizadores" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <header className="space-y-0.5">
                    <h1 className="text-[28px] font-semibold text-[#0B2E4F]">
                        Utilizadores
                    </h1>
                    <p className="text-sm text-[#6B7280]">
                        Gere as contas de alunos, professores, coordenação e
                        monitores
                    </p>
                </header>

                <nav
                    aria-label="Tipo de utilizador"
                    className="flex gap-2 border-b border-[#D9DEE5]"
                >
                    {separadores.map((separador) => {
                        const ativo = separador.tipo === tipo;

                        return (
                            <Link
                                key={separador.tipo}
                                href={utilizadoresIndex({
                                    query: { tipo: separador.tipo },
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
                                {separador.titulo} ({totais[separador.tipo]})
                            </Link>
                        );
                    })}
                </nav>

                <div className="overflow-x-auto rounded-md border border-[#D9DEE5] bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#7FA9C5] text-[13px] text-[#0B2E4F]">
                            <tr>
                                <th className={th}>Nome</th>
                                {extra.map((coluna) => (
                                    <th key={coluna.titulo} className={th}>
                                        {coluna.titulo}
                                    </th>
                                ))}
                                <th className={th}>Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E3E7EC] text-[#1F2937]">
                            {utilizadores.map((utilizador) => (
                                <tr key={utilizador.id}>
                                    <td className={td}>
                                        <div>{utilizador.nome}</div>
                                        <div className="text-xs text-[#6B7280]">
                                            {utilizador.email}
                                        </div>
                                    </td>
                                    {extra.map((coluna) => (
                                        <td
                                            key={coluna.titulo}
                                            className={cn(
                                                td,
                                                coluna.numerica &&
                                                    'tabular-nums',
                                            )}
                                        >
                                            {coluna.valor(utilizador) || '—'}
                                        </td>
                                    ))}
                                    <td className={td}>
                                        <Estado
                                            desativadoEm={
                                                utilizador.desativado_em
                                            }
                                        />
                                    </td>
                                </tr>
                            ))}

                            {utilizadores.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={extra.length + 2}
                                        className="px-4 py-8 text-center text-[#6B7280]"
                                    >
                                        {vazio[tipo]}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <p className="text-[13px] text-[#6B7280]">{notas[tipo]}</p>
            </div>
        </>
    );
}

function Estado({ desativadoEm }: { desativadoEm: string | null }) {
    if (desativadoEm) {
        return (
            <Badge
                title={`Desativada a ${new Date(desativadoEm).toLocaleDateString('pt-PT')}`}
                className="rounded-full border border-dashed border-[#6B7280] bg-transparent px-2.5 text-xs font-medium text-[#1F2937]"
            >
                Desativada
            </Badge>
        );
    }

    return (
        <Badge className="rounded-full border-transparent bg-[#8CC8E8] px-2.5 text-xs font-medium text-[#0B2E4F]">
            Ativa
        </Badge>
    );
}
