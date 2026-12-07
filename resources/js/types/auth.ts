export type User = {
    id: number;
    nome: string;
    email: string;
    roles: string[];
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Perfil = 'coordenacao' | 'professor';

export type Auth = {
    user: User;
    // só preenchido para quem é coordenação e professor ao mesmo tempo
    perfil: Perfil | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
