import { apiGet, apiPost, apiPatch, apiDelete } from './client';
import type { Rol, Usuario } from './auth';

// Gestión de cuentas: solo la ve el super_admin.

export type NuevoUsuario = {
    email: string;
    contrasena: string;
    rol: Rol;
    alcance?: string | null;
};

export type CambiosUsuario = {
    rol?: Rol;
    alcance?: string | null;
    contrasena?: string;
};

export function listarUsuarios(): Promise<Usuario[]> {
    return apiGet<Usuario[]>('/usuarios');
}

export function crearUsuario(datos: NuevoUsuario): Promise<Usuario> {
    return apiPost<Usuario>('/usuarios', datos);
}

export function actualizarUsuario(id: string, cambios: CambiosUsuario): Promise<Usuario> {
    return apiPatch<Usuario>(`/usuarios/${id}`, cambios);
}

export function borrarUsuario(id: string): Promise<void> {
    return apiDelete(`/usuarios/${id}`);
}
