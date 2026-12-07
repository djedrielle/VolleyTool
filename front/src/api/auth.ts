import { apiPost } from './client';

export type Rol = 'usuario' | 'equipo' | 'admin' | 'super_admin';

export type Usuario = {
    id: string;
    email: string;
    rol: Rol;
    // El equipo al que está limitado un usuario con rol `equipo`.
    alcance: string | null;
};

export function login(
    email: string,
    contrasena: string,
): Promise<{ token: string; usuario: Usuario }> {
    return apiPost('/auth/login', { email, contrasena });
}
