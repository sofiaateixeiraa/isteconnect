import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import UtilizadorController from '@/actions/App/Http/Controllers/Coordenacao/UtilizadorController';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { index as utilizadoresIndex } from '@/routes/coordenacao/utilizadores';

type Tipo = 'aluno' | 'professor' | 'coordenacao' | 'monitor';

// os monitores são criados pelas empresas, não pela coordenação
type TipoNovo = Exclude<Tipo, 'monitor'>;

type Curso = { id: number; nome: string };

type Utilizador = {
    id: number;
    nome: string;
    email: string;
    roles: string[];
    desativado_em: string | null;
    convite_pendente: boolean;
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
    cursos: Curso[];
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

const botaoPrincipal =
    'rounded-[4px] bg-[#0A6FC2] px-5 text-white hover:bg-[#085EA6]';
const botaoContorno =
    'rounded-[4px] border-[#0A6FC2] px-5 text-[#0A6FC2] hover:bg-[#0A6FC2]/10 hover:text-[#0A6FC2]';
const campo =
    'h-11 rounded-md border-[#9CA3AF] bg-white px-3 text-[15px] text-[#1F2937] shadow-none focus-visible:border-[#0A6FC2] focus-visible:ring-[#0A6FC2]/20';
const lista =
    'h-11 w-full rounded-md border border-[#9CA3AF] bg-white px-3 text-[15px] text-[#1F2937] outline-none focus-visible:border-[#0A6FC2] focus-visible:ring-[3px] focus-visible:ring-[#0A6FC2]/20 aria-invalid:border-destructive';

export default function Utilizadores({
    tipo,
    utilizadores,
    totais,
    cursos,
}: Props) {
    const extra = colunas[tipo];

    return (
        <>
            <Head title="Utilizadores" />

            <div className="flex flex-col gap-6 px-8 py-8">
                <header className="flex items-end justify-between gap-4">
                    <div className="space-y-0.5">
                        <h1 className="text-[28px] font-semibold text-[#0B2E4F]">
                            Utilizadores
                        </h1>
                        <p className="text-sm text-[#6B7280]">
                            Gere as contas de alunos, professores, coordenação
                            e monitores
                        </p>
                    </div>

                    <NovoUtilizadorDialog
                        tipoInicial={tipo === 'monitor' ? 'aluno' : tipo}
                        cursos={cursos}
                    />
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
                                        <Estado utilizador={utilizador} />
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

function Estado({ utilizador }: { utilizador: Utilizador }) {
    if (utilizador.desativado_em) {
        return (
            <Badge
                title={`Desativada a ${new Date(utilizador.desativado_em).toLocaleDateString('pt-PT')}`}
                className="rounded-full border border-dashed border-[#6B7280] bg-transparent px-2.5 text-xs font-medium text-[#1F2937]"
            >
                Desativada
            </Badge>
        );
    }

    // ainda não definiu a palavra-passe pelo link do convite
    if (utilizador.convite_pendente) {
        return (
            <Badge className="rounded-full border-transparent bg-[#D9C800] px-2.5 text-xs font-medium text-[#3A3500]">
                Convite pendente
            </Badge>
        );
    }

    return (
        <Badge className="rounded-full border-transparent bg-[#8CC8E8] px-2.5 text-xs font-medium text-[#0B2E4F]">
            Ativa
        </Badge>
    );
}

const tiposNovos: { tipo: TipoNovo; titulo: string }[] = [
    { tipo: 'aluno', titulo: 'Aluno' },
    { tipo: 'professor', titulo: 'Professor' },
    { tipo: 'coordenacao', titulo: 'Coordenação' },
];

// cria a conta e envia o convite por email para a pessoa definir a palavra-passe
function NovoUtilizadorDialog({
    tipoInicial,
    cursos,
}: {
    tipoInicial: TipoNovo;
    cursos: Curso[];
}) {
    const [open, setOpen] = useState(false);
    const [tipo, setTipo] = useState<TipoNovo>(tipoInicial);

    const mudarAberto = (aberto: boolean) => {
        setOpen(aberto);

        // ao abrir, começa no tipo do separador onde se está
        if (aberto) {
            setTipo(tipoInicial);
        }
    };

    return (
        <Dialog open={open} onOpenChange={mudarAberto}>
            <DialogTrigger asChild>
                <Button className={`h-11 ${botaoPrincipal}`}>
                    Novo utilizador
                </Button>
            </DialogTrigger>

            <DialogContent className="max-h-[90svh] gap-0 overflow-y-auto bg-white p-8 text-[#1F2937] sm:max-w-[560px]">
                <Form
                    {...UtilizadorController.store.form()}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setOpen(false)}
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <DialogHeader className="gap-3 text-left">
                                <DialogTitle className="text-2xl font-semibold text-[#0B2E4F]">
                                    Novo utilizador
                                </DialogTitle>
                                <DialogDescription className="text-[15px] text-[#6B7280]">
                                    A pessoa recebe um convite por email para
                                    definir a palavra-passe.
                                </DialogDescription>
                            </DialogHeader>

                            <fieldset className="grid gap-2">
                                <legend className="mb-2 text-sm">Tipo</legend>
                                <div className="grid grid-cols-3 gap-2">
                                    {tiposNovos.map((opcao) => (
                                        <label
                                            key={opcao.tipo}
                                            className={cn(
                                                'flex h-11 cursor-pointer items-center justify-center rounded-md border text-sm has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-[#0A6FC2]/20',
                                                tipo === opcao.tipo
                                                    ? 'border-[#0A6FC2] bg-[#EEF6FD] font-semibold text-[#0A6FC2]'
                                                    : 'border-[#D9DEE5] hover:bg-[#F7F9FB]',
                                            )}
                                        >
                                            <input
                                                type="radio"
                                                name="tipo"
                                                value={opcao.tipo}
                                                checked={tipo === opcao.tipo}
                                                onChange={() =>
                                                    setTipo(opcao.tipo)
                                                }
                                                className="sr-only"
                                            />
                                            {opcao.titulo}
                                        </label>
                                    ))}
                                </div>
                                <InputError message={errors.tipo} />
                            </fieldset>

                            <Campo id="novo-nome" titulo="Nome" erro={errors.nome}>
                                <Input
                                    id="novo-nome"
                                    name="nome"
                                    required
                                    maxLength={150}
                                    autoComplete="off"
                                    aria-invalid={!!errors.nome}
                                    className={campo}
                                />
                            </Campo>

                            <Campo
                                id="novo-email"
                                titulo="Email"
                                erro={errors.email}
                            >
                                <Input
                                    id="novo-email"
                                    name="email"
                                    type="email"
                                    required
                                    maxLength={150}
                                    autoComplete="off"
                                    placeholder="nome@my.istec.pt"
                                    aria-invalid={!!errors.email}
                                    className={campo}
                                />
                            </Campo>

                            {tipo === 'aluno' && (
                                <>
                                    <div className="grid grid-cols-[1fr_120px] items-start gap-4">
                                        <Campo
                                            id="novo-numero"
                                            titulo="Número de aluno"
                                            erro={errors.numero}
                                        >
                                            <Input
                                                id="novo-numero"
                                                name="numero"
                                                required
                                                maxLength={20}
                                                autoComplete="off"
                                                aria-invalid={!!errors.numero}
                                                className={campo}
                                            />
                                        </Campo>

                                        <Campo
                                            id="novo-ano"
                                            titulo="Ano"
                                            erro={errors.ano}
                                        >
                                            <select
                                                id="novo-ano"
                                                name="ano"
                                                required
                                                defaultValue="1"
                                                aria-invalid={!!errors.ano}
                                                className={lista}
                                            >
                                                <option value="1">1.º</option>
                                                <option value="2">2.º</option>
                                            </select>
                                        </Campo>
                                    </div>

                                    <Campo
                                        id="novo-curso"
                                        titulo="Curso"
                                        erro={errors.curso_id}
                                    >
                                        <select
                                            id="novo-curso"
                                            name="curso_id"
                                            required
                                            defaultValue=""
                                            aria-invalid={!!errors.curso_id}
                                            className={lista}
                                        >
                                            <option value="" disabled>
                                                Escolhe o curso
                                            </option>
                                            {cursos.map((curso) => (
                                                <option
                                                    key={curso.id}
                                                    value={curso.id}
                                                >
                                                    {curso.nome}
                                                </option>
                                            ))}
                                        </select>
                                    </Campo>
                                </>
                            )}

                            {tipo === 'professor' && (
                                <>
                                    <Campo
                                        id="novo-departamento"
                                        titulo="Departamento (opcional)"
                                        erro={errors.departamento}
                                    >
                                        <Input
                                            id="novo-departamento"
                                            name="departamento"
                                            maxLength={100}
                                            autoComplete="off"
                                            aria-invalid={
                                                !!errors.departamento
                                            }
                                            className={campo}
                                        />
                                    </Campo>

                                    <label className="flex cursor-pointer items-start gap-3 text-sm">
                                        <input
                                            type="checkbox"
                                            name="coordenacao"
                                            value="1"
                                            className="mt-0.5 size-4 accent-[#0A6FC2]"
                                        />
                                        <span className="grid gap-0.5">
                                            <span>Também é da coordenação</span>
                                            <span className="text-xs text-[#6B7280]">
                                                Pode mudar entre o perfil de
                                                professor e o da coordenação.
                                            </span>
                                        </span>
                                    </label>
                                </>
                            )}

                            <div className="mt-1 flex gap-3">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className={`h-11 ${botaoPrincipal}`}
                                >
                                    Criar e enviar convite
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
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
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
        <div className="grid gap-2">
            <Label htmlFor={id} className="text-sm font-normal">
                {titulo}
            </Label>
            {children}
            <InputError message={erro} />
        </div>
    );
}
