import { Link, router, usePage } from '@inertiajs/react';
import {
    Bell,
    Briefcase,
    Building2,
    GraduationCap,
    Inbox,
    LayoutDashboard,
    LogOut,
    MessageSquare,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useForcarModoClaro } from '@/hooks/use-forcar-modo-claro';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import { dashboard, validacao } from '@/routes/empresa';
import { index as ofertasIndex } from '@/routes/empresa/ofertas';

type NavItem = {
    title: string;
    icon: LucideIcon;
    href?: string;
    // o Início só fica ativo na própria página, os outros também nas subpáginas
    exato?: boolean;
};

// os itens sem href ainda não têm página e ficam desativados
const navItems: NavItem[] = [
    {
        title: 'Início',
        icon: LayoutDashboard,
        href: dashboard().url,
        exato: true,
    },
    { title: 'Ofertas', icon: Briefcase, href: ofertasIndex().url },
    { title: 'Candidaturas', icon: Inbox },
    { title: 'Estagiários', icon: GraduationCap },
    { title: 'Equipa', icon: Users },
    { title: 'Perfil da empresa', icon: Building2 },
    { title: 'Mensagens', icon: MessageSquare },
    { title: 'Notificações', icon: Bell },
];

// enquanto a empresa não for aprovada só o Início (a validação) tem página
const navItemsPorValidar: NavItem[] = navItems.map((item) => ({
    ...item,
    href: item.title === 'Início' ? validacao().url : undefined,
}));

export default function EmpresaLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    useForcarModoClaro();

    return (
        <div className="flex min-h-svh bg-[#F1F3F5] text-[#1F2937]">
            <Sidebar />

            <div className="flex min-w-0 flex-1 flex-col">
                <Topbar />
                <main className="flex-1">{children}</main>
            </div>
        </div>
    );
}

function Sidebar() {
    const { url, component } = usePage();
    const caminho = url.split('?')[0];
    const porValidar = component === 'empresa/validacao';
    const itens = porValidar ? navItemsPorValidar : navItems;

    return (
        <aside className="hidden w-60 shrink-0 flex-col bg-[#0B3157] md:flex">
            <Link
                href={porValidar ? validacao() : dashboard()}
                className="block px-6 pt-8 pb-10"
            >
                <img
                    src="/images/logo-dark.png"
                    alt="ISTEConnect, Portal de Estágios"
                    className="h-auto w-full"
                />
            </Link>

            <nav className="flex flex-col gap-1 px-4">
                {itens.map((item) => {
                    const ativo =
                        !!item.href &&
                        (item.exato
                            ? caminho === item.href
                            : caminho.startsWith(item.href));
                    const Icone = item.icon;
                    const conteudo = (
                        <>
                            <Icone
                                className={cn(
                                    'size-[18px] shrink-0',
                                    ativo ? 'text-white' : 'text-[#00ACE4]',
                                )}
                            />
                            {item.title}
                        </>
                    );

                    return item.href ? (
                        <Link
                            key={item.title}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-white',
                                ativo ? 'bg-[#0A6FC2]' : 'hover:bg-white/10',
                            )}
                            aria-current={ativo ? 'page' : undefined}
                        >
                            {conteudo}
                        </Link>
                    ) : (
                        <span
                            key={item.title}
                            title={
                                porValidar
                                    ? 'Disponível depois de a conta ser aprovada'
                                    : 'Brevemente'
                            }
                            aria-disabled
                            className="flex cursor-not-allowed items-center gap-3 rounded-md px-3 py-2.5 text-sm text-white opacity-50"
                        >
                            {conteudo}
                        </span>
                    );
                })}
            </nav>
        </aside>
    );
}

function Topbar() {
    const { auth } = usePage().props;
    const getInitials = useInitials();

    return (
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#E3E7EC] bg-white px-8">
            <input
                type="search"
                placeholder="Pesquisar ofertas"
                aria-label="Pesquisar ofertas"
                className="h-10 w-full max-w-[380px] rounded-full bg-[#F1F3F5] px-4 text-sm text-[#1F2937] outline-none placeholder:text-[#6B7280] focus-visible:ring-2 focus-visible:ring-[#0A6FC2]/40"
            />

            <div className="flex items-center gap-4">
                <button
                    type="button"
                    aria-label="Notificações"
                    className="flex size-10 items-center justify-center rounded-full bg-[#F1F3F5] text-[#1F2937] hover:bg-[#E5E8EC]"
                >
                    <Bell className="size-[18px]" />
                </button>

                {auth.user && (
                    <DropdownMenu>
                        <DropdownMenuTrigger className="flex items-center gap-3 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#0A6FC2]/40">
                            <span className="flex size-9 items-center justify-center rounded-full bg-[#7FA9C5] text-xs font-semibold text-white">
                                {getInitials(auth.user.nome)}
                            </span>
                            <span className="text-sm font-medium text-[#1F2937]">
                                {auth.user.nome}
                            </span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-56">
                            <DropdownMenuLabel className="p-0 font-normal">
                                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                    <UserInfo user={auth.user} showEmail />
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link
                                    className="block w-full cursor-pointer"
                                    href={logout()}
                                    as="button"
                                    onClick={() => router.flushAll()}
                                >
                                    <LogOut className="mr-2" />
                                    Terminar sessão
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </header>
    );
}
