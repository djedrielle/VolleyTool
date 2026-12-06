import { apiGet } from './client';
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
