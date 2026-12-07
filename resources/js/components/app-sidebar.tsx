import { Link, usePage } from '@inertiajs/react';
import { Building2, LayoutDashboard, LayoutGrid } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { dashboard as coordenacaoDashboard } from '@/routes/coordenacao';
import { index as empresasIndex } from '@/routes/coordenacao/empresas';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const { auth } = usePage().props;

    // a coordenação tem o seu próprio início e a página das empresas por aprovar,
    // a não ser que quem também é professor tenha mudado para o perfil de professor
    const verCoordenacao =
        auth.user?.roles?.includes('coordenacao') &&
        auth.perfil !== 'professor';
    const mainNavItems: NavItem[] = verCoordenacao
        ? [
              {
                  title: 'Início',
                  href: coordenacaoDashboard(),
                  icon: LayoutDashboard,
              },
              {
                  title: 'Empresas',
                  href: empresasIndex(),
                  icon: Building2,
              },
          ]
        : [
              {
                  title: 'Dashboard',
                  href: dashboard(),
                  icon: LayoutGrid,
              },
          ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
