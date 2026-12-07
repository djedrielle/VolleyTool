import { apiGet, apiPost, apiPatch } from './client';

export type Torneo = {
    id: string;
    nombre: string;
    temporada: number;
    categoria: 'femenino' | 'masculino';
    fechaInicio: string | null;
    fechaFin: string | null;
    formato: string | null;
};

export function listarTorneos(): Promise<Torneo[]> {
    return apiGet<Torneo[]>('/torneos');
}

export function obtenerTorneo(id: string): Promise<Torneo> {
    return apiGet<Torneo>(`/torneos/${id}`);
}
export type NuevoTorneo = {
    nombre: string;
    temporada: number;
    categoria: 'femenino' | 'masculino';
    fechaInicio?: string | null;
    fechaFin?: string | null;
    formato?: string | null;
};

export function crearTorneo(datos: NuevoTorneo): Promise<Torneo> {
    return apiPost<Torneo>('/torneos', datos);
}

export function actualizarTorneo(id: string, cambios: Partial<NuevoTorneo>): Promise<Torneo> {
    return apiPatch<Torneo>(`/torneos/${id}`, cambios);
}
