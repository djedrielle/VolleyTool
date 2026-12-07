import { apiGet, apiPost, apiPatch } from './client';
import { query } from './metricas';

export type EstadoPartido = 'programado' | 'en_vivo' | 'finalizado' | 'suspendido';

export type Partido = {
    id: string;
    torneoId: string;
    jornada: number | null;
    fechaHora: string; // ISO 8601
    sede: string | null;
    estado: EstadoPartido;
    equipoLocalId: string;
    equipoVisitaId: string;
};

export type FiltrosPartido = {
    torneoId?: string;
    equipoId?: string;
    estado?: EstadoPartido;
};

// El calendario. Los filtros los resuelve el backend: acá no se baja
// todo para después descartar.
export function listarPartidos(filtros: FiltrosPartido = {}): Promise<Partido[]> {
    return apiGet<Partido[]>(`/partidos${query(filtros)}`);
}

export function obtenerPartido(id: string): Promise<Partido> {
    return apiGet<Partido>(`/partidos/${id}`);
}

export type NuevoPartido = {
    torneoId: string;
    fechaHora: string;
    equipoLocalId: string;
    equipoVisitaId: string;
    jornada?: number | null;
    sede?: string | null;
    estado?: EstadoPartido;
};

export function crearPartido(datos: NuevoPartido): Promise<Partido> {
    return apiPost<Partido>('/partidos', datos);
}

// Los equipos no se cambian al editar: un partido sin sus dos equipos
// no existe, así que se programa de nuevo si hay que corregirlos.
export type CambiosPartido = {
    jornada?: number | null;
    fechaHora?: string;
    sede?: string | null;
    estado?: EstadoPartido;
};

export function actualizarPartido(id: string, cambios: CambiosPartido): Promise<Partido> {
    return apiPatch<Partido>(`/partidos/${id}`, cambios);
}
