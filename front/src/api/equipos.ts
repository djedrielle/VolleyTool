import { apiGet, apiPost, apiPatch } from './client';

export type Equipo = {
    id: string;
    nombre: string;
    corto: string;
    categoria: 'femenino' | 'masculino';
    provincia: string | null;
    sede: string | null;
    color: string | null;
    fundado: string | null;
};

export function listarEquipos(): Promise<Equipo[]> {
    return apiGet<Equipo[]>('/equipos');
}

export function obtenerEquipo(id: string): Promise<Equipo> {
    return apiGet<Equipo>(`/equipos/${id}`)
}
export type NuevoEquipo = {
    nombre: string;
    corto: string;
    categoria: 'femenino' | 'masculino';
    provincia?: string | null;
    sede?: string | null;
    color?: string | null;
    fundado?: number | null;
};

export function crearEquipo(datos: NuevoEquipo): Promise<Equipo> {
    return apiPost<Equipo>('/equipos', datos);
}

export function actualizarEquipo(id: string, cambios: Partial<NuevoEquipo>): Promise<Equipo> {
    return apiPatch<Equipo>(`/equipos/${id}`, cambios);
}
