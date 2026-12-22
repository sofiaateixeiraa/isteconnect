import { useLayoutEffect } from 'react';

// os designs da coordenação e da empresa são só claros, tira o modo escuro enquanto a página está aberta
export function useForcarModoClaro() {
    useLayoutEffect(() => {
        const html = document.documentElement;
        const estavaEscuro = html.classList.contains('dark');
        const colorScheme = html.style.colorScheme;

        html.classList.remove('dark');
        html.style.colorScheme = 'light';

        return () => {
            html.classList.toggle('dark', estavaEscuro);
            html.style.colorScheme = colorScheme;
        };
    }, []);
}
