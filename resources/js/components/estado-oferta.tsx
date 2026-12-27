import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type Estado = 'rascunho' | 'publicada' | 'encerrada' | 'cancelada';

const estados: Record<Estado, { titulo: string; cor: string }> = {
    rascunho: {
        titulo: 'Rascunho',
        cor: 'border-[#9CA3AF] bg-[#F1F3F5] text-[#1F2937]',
    },
    publicada: {
        titulo: 'Publicada',
        cor: 'border-transparent bg-[#0A6FC2] text-white',
    },
    encerrada: {
        titulo: 'Encerrada',
        cor: 'border-dashed border-[#6B7280] bg-transparent text-[#1F2937]',
    },
    cancelada: {
        titulo: 'Cancelada',
        cor: 'border-dashed border-[#6B7280] bg-transparent text-[#6B7280]',
    },
};

export function EstadoOferta({ estado }: { estado: Estado }) {
    return (
        <Badge
            className={cn(
                'rounded-full px-2.5 text-xs font-medium',
                estados[estado].cor,
            )}
        >
            {estados[estado].titulo}
        </Badge>
    );
}
