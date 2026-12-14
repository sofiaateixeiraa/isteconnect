import { Form, Head, Link, usePage } from '@inertiajs/react';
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
import { index as importarIndex } from '@/routes/coordenacao/utilizadores/importar';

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
    curso_id: number | null;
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

                    <div className="flex gap-3">
                        <Button
                            asChild
                            variant="outline"
                            className={`h-11 ${botaoContorno}`}
                        >
                            <Link href={importarIndex()}>Importar CSV</Link>
                        </Button>
                        <UtilizadorDialog
                            tipoInicial={tipo === 'monitor' ? 'aluno' : tipo}
                            cursos={cursos}
                        />
                    </div>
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
                                <th className={th}>Ações</th>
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
                                    <td className={td}>
                                        <UtilizadorDialog
                                            utilizador={utilizador}
                                            cursos={cursos}
                                        />
                                    </td>
                                </tr>
                            ))}

                            {utilizadores.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={extra.length + 3}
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

const nomesTipos: Record<Tipo, string> = {
    aluno: 'Aluno',
    professor: 'Professor',
    coordenacao: 'Coordenação',
    monitor: 'Monitor',
};

// o tipo que decide os campos, igual ao UtilizadorRequest::tipoDe
function tipoDe(utilizador: Utilizador): Tipo {
    if (utilizador.roles.includes('aluno')) {
        return 'aluno';
    }

    if (utilizador.roles.includes('professor')) {
        return 'professor';
    }

    if (utilizador.roles.includes('monitor')) {
        return 'monitor';
    }

    return 'coordenacao';
}

// sem utilizador cria a conta e envia o convite; com utilizador edita e mostra as ações da conta
function UtilizadorDialog({
    utilizador,
    tipoInicial = 'aluno',
    cursos,
}: {
    utilizador?: Utilizador;
    tipoInicial?: TipoNovo;
    cursos: Curso[];
}) {
    const { auth } = usePage().props;
    const [open, setOpen] = useState(false);
    const [tipoNovo, setTipoNovo] = useState<TipoNovo>(tipoInicial);
    const tipo = utilizador ? tipoDe(utilizador) : tipoNovo;
    const id = utilizador ? `utilizador-${utilizador.id}` : 'utilizador-novo';
    const propria = !!utilizador && utilizador.id === auth.user?.id;

    const mudarAberto = (aberto: boolean) => {
        setOpen(aberto);

        // ao abrir, começa no tipo do separador onde se está
        if (aberto) {
            setTipoNovo(tipoInicial);
        }
    };

    return (
        <Dialog open={open} onOpenChange={mudarAberto}>
            <DialogTrigger asChild>
                {utilizador ? (
                    <button
                        type="button"
                        className="rounded-sm text-sm font-medium text-[#0A6FC2] hover:underline focus-visible:ring-2 focus-visible:ring-[#0A6FC2]/40 focus-visible:outline-none"
                    >
                        Editar
                    </button>
                ) : (
                    <Button className={`h-11 ${botaoPrincipal}`}>
                        Novo utilizador
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="max-h-[90svh] gap-0 overflow-y-auto bg-white p-8 text-[#1F2937] sm:max-w-[560px]">
                <Form
                    {...(utilizador
                        ? UtilizadorController.update.form(utilizador.id)
                        : UtilizadorController.store.form())}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setOpen(false)}
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <DialogHeader className="gap-3 text-left">
                                <DialogTitle className="text-2xl font-semibold text-[#0B2E4F]">
                                    {utilizador
                                        ? 'Editar utilizador'
                                        : 'Novo utilizador'}
                                </DialogTitle>
                                <DialogDescription className="text-[15px] text-[#6B7280]">
                                    {utilizador
                                        ? `${nomesTipos[tipo]}${utilizador.empresa ? ` · ${utilizador.empresa}` : ''}`
                                        : 'A pessoa recebe um convite por email para definir a palavra-passe.'}
                                </DialogDescription>
                            </DialogHeader>

                            {!utilizador && (
                                <fieldset className="grid gap-2">
                                    <legend className="mb-2 text-sm">
                                        Tipo
                                    </legend>
                                    <div className="grid grid-cols-3 gap-2">
                                        {tiposNovos.map((opcao) => (
                                            <label
                                                key={opcao.tipo}
                                                className={cn(
                                                    'flex h-11 cursor-pointer items-center justify-center rounded-md border text-sm has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-[#0A6FC2]/20',
                                                    tipoNovo === opcao.tipo
                                                        ? 'border-[#0A6FC2] bg-[#EEF6FD] font-semibold text-[#0A6FC2]'
                                                        : 'border-[#D9DEE5] hover:bg-[#F7F9FB]',
                                                )}
                                            >
                                                <input
                                                    type="radio"
                                                    name="tipo"
                                                    value={opcao.tipo}
                                                    checked={
                                                        tipoNovo === opcao.tipo
                                                    }
                                                    onChange={() =>
                                                        setTipoNovo(opcao.tipo)
                                                    }
                                                    className="sr-only"
                                                />
                                                {opcao.titulo}
                                            </label>
                                        ))}
                                    </div>
                                    <InputError message={errors.tipo} />
                                </fieldset>
                            )}

                            <Campo
                                id={`${id}-nome`}
                                titulo="Nome"
                                erro={errors.nome}
                            >
                                <Input
                                    id={`${id}-nome`}
                                    name="nome"
                                    required
                                    maxLength={150}
                                    defaultValue={utilizador?.nome ?? ''}
                                    autoComplete="off"
                                    aria-invalid={!!errors.nome}
                                    className={campo}
                                />
                            </Campo>

                            <Campo
                                id={`${id}-email`}
                                titulo="Email"
                                erro={errors.email}
                            >
                                <Input
                                    id={`${id}-email`}
                                    name="email"
                                    type="email"
                                    required
                                    maxLength={150}
                                    defaultValue={utilizador?.email ?? ''}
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
                                            id={`${id}-numero`}
                                            titulo="Número de aluno"
                                            erro={errors.numero}
                                        >
                                            <Input
                                                id={`${id}-numero`}
                                                name="numero"
                                                required
                                                maxLength={20}
                                                defaultValue={
                                                    utilizador?.numero ?? ''
                                                }
                                                autoComplete="off"
                                                aria-invalid={!!errors.numero}
                                                className={campo}
                                            />
                                        </Campo>

                                        <Campo
                                            id={`${id}-ano`}
                                            titulo="Ano"
                                            erro={errors.ano}
                                        >
                                            <select
                                                id={`${id}-ano`}
                                                name="ano"
                                                required
                                                defaultValue={String(
                                                    utilizador?.ano ?? 1,
                                                )}
                                                aria-invalid={!!errors.ano}
                                                className={lista}
                                            >
                                                <option value="1">1.º</option>
                                                <option value="2">2.º</option>
                                            </select>
                                        </Campo>
                                    </div>

                                    <Campo
                                        id={`${id}-curso`}
                                        titulo="Curso"
                                        erro={errors.curso_id}
                                    >
                                        <select
                                            id={`${id}-curso`}
                                            name="curso_id"
                                            required
                                            defaultValue={String(
                                                utilizador?.curso_id ?? '',
                                            )}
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
                                        id={`${id}-departamento`}
                                        titulo="Departamento (opcional)"
                                        erro={errors.departamento}
                                    >
                                        <Input
                                            id={`${id}-departamento`}
                                            name="departamento"
                                            maxLength={100}
                                            defaultValue={
                                                utilizador?.departamento ?? ''
                                            }
                                            autoComplete="off"
                                            aria-invalid={
                                                !!errors.departamento
                                            }
                                            className={campo}
                                        />
                                    </Campo>

                                    <div className="grid gap-2">
                                        <label className="flex cursor-pointer items-start gap-3 text-sm">
                                            <input
                                                type="checkbox"
                                                name="coordenacao"
                                                value="1"
                                                defaultChecked={
                                                    !!utilizador?.roles.includes(
                                                        'coordenacao',
                                                    )
                                                }
                                                className="mt-0.5 size-4 accent-[#0A6FC2]"
                                            />
                                            <span className="grid gap-0.5">
                                                <span>
                                                    Também é da coordenação
                                                </span>
                                                <span className="text-xs text-[#6B7280]">
                                                    Pode mudar entre o perfil
                                                    de professor e o da
                                                    coordenação.
                                                </span>
                                            </span>
                                        </label>
                                        <InputError
                                            message={errors.coordenacao}
                                        />
                                    </div>
                                </>
                            )}

                            {tipo === 'monitor' && (
                                <Campo
                                    id={`${id}-cargo`}
                                    titulo="Cargo (opcional)"
                                    erro={errors.cargo}
                                >
                                    <Input
                                        id={`${id}-cargo`}
                                        name="cargo"
                                        maxLength={100}
                                        defaultValue={utilizador?.cargo ?? ''}
                                        autoComplete="off"
                                        aria-invalid={!!errors.cargo}
                                        className={campo}
                                    />
                                </Campo>
                            )}

                            <div className="mt-1 flex gap-3">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className={`h-11 ${botaoPrincipal}`}
                                >
                                    {utilizador
                                        ? 'Guardar alterações'
                                        : 'Criar e enviar convite'}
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

                {utilizador && (
                    <AcoesConta
                        utilizador={utilizador}
                        propria={propria}
                        onFeito={() => setOpen(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

// por baixo do formulário: reenviar o convite e desativar ou reativar a conta
function AcoesConta({
    utilizador,
    propria,
    onFeito,
}: {
    utilizador: Utilizador;
    propria: boolean;
    onFeito: () => void;
}) {
    const ativa = !utilizador.desativado_em;
    const podeReenviar = ativa && utilizador.convite_pendente;

    // a própria conta não se desativa, por isso pode não haver nada a mostrar
    if (!podeReenviar && ativa && propria) {
        return null;
    }

    return (
        <div className="mt-6 flex flex-col gap-4 border-t border-[#E3E7EC] pt-5">
            {podeReenviar && (
                <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#6B7280]">
                        Ainda não definiu a palavra-passe.
                    </span>
                    <Form
                        {...UtilizadorController.reenviarConvite.form(
                            utilizador.id,
                        )}
                        options={{ preserveScroll: true }}
                        onSuccess={onFeito}
                    >
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing}
                                className="text-sm font-medium text-[#0A6FC2] hover:underline disabled:opacity-50"
                            >
                                Reenviar convite
                            </button>
                        )}
                    </Form>
                </div>
            )}

            {ativa ? (
                !propria && (
                    <Confirmar
                        form={UtilizadorController.desativar.form(
                            utilizador.id,
                        )}
                        texto="Desativar conta"
                        pergunta="A pessoa deixa de conseguir entrar. Continuar?"
                        confirmar="Sim, desativar"
                        perigo
                        onFeito={onFeito}
                    />
                )
            ) : (
                <Confirmar
                    form={UtilizadorController.reativar.form(utilizador.id)}
                    texto="Reativar conta"
                    pergunta="A pessoa volta a conseguir entrar. Continuar?"
                    confirmar="Sim, reativar"
                    onFeito={onFeito}
                />
            )}
        </div>
    );
}

// pede uma segunda confirmação antes de submeter
function Confirmar({
    form,
    texto,
    pergunta,
    confirmar,
    perigo = false,
    onFeito,
}: {
    form: { action: string; method: 'get' | 'post' };
    texto: string;
    pergunta: string;
    confirmar: string;
    perigo?: boolean;
    onFeito: () => void;
}) {
    const [aConfirmar, setAConfirmar] = useState(false);
    const cor = perigo ? 'text-[#B42318]' : 'text-[#0A6FC2]';

    return (
        <Form
            {...form}
            options={{ preserveScroll: true }}
            onSuccess={onFeito}
            className="flex items-center justify-between gap-3"
        >
            {({ processing }) =>
                aConfirmar ? (
                    <>
                        <span className="text-sm text-[#6B7280]">
                            {pergunta}
                        </span>
                        <div className="flex shrink-0 gap-3">
                            <button
                                type="button"
                                onClick={() => setAConfirmar(false)}
                                className="text-sm text-[#4B5563] hover:underline"
                            >
                                Não
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className={`text-sm font-medium ${cor} hover:underline disabled:opacity-50`}
                            >
                                {confirmar}
                            </button>
                        </div>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => setAConfirmar(true)}
                        className={`text-sm font-medium ${cor} hover:underline`}
                    >
                        {texto}
                    </button>
                )
            }
        </Form>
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
