import { Link, usePage } from '@inertiajs/react';
import { GraduationCap, UserCog } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { update } from '@/routes/perfil';
import type { Perfil } from '@/types';

const opcoes: { perfil: Perfil; titulo: string; icon: LucideIcon }[] = [
    { perfil: 'coordenacao', titulo: 'Coordenação', icon: UserCog },
    { perfil: 'professor', titulo: 'Professor', icon: GraduationCap },
];

// troca entre a área da coordenação e a de professor, só aparece a quem tem os dois roles
export function PerfilToggle({ ativo }: { ativo: Perfil }) {
    const { auth } = usePage().props;

    if (auth.perfil === null) {
        return null;
    }

    return (
        <div
            role="group"
            aria-label="Perfil"
            className="flex shrink-0 items-center rounded-full bg-[#F1F3F5] p-1"
        >
            {opcoes.map(({ perfil, titulo, icon: Icone }) => {
                const selecionado = perfil === ativo;
                const conteudo = (
                    <>
                        <Icone
                            className={cn(
                                'size-4',
                                selecionado
                                    ? 'text-[#0A6FC2]'
                                    : 'text-[#6B7280]',
                            )}
                        />
                        {titulo}
                    </>
                );
                const classes = cn(
                    'flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm',
                    selecionado
                        ? 'bg-white font-semibold text-[#0B2E4F] shadow-sm'
                        : 'text-[#6B7280] hover:text-[#1F2937]',
                );

                return selecionado ? (
                    <span key={perfil} aria-current="true" className={classes}>
                        {conteudo}
                    </span>
                ) : (
                    <Link
                        key={perfil}
                        href={update()}
                        data={{ perfil }}
                        as="button"
                        className={classes}
                    >
                        {conteudo}
                    </Link>
                );
            })}
        </div>
    );
}
