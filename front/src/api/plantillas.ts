import { apiGet, apiPost } from './client';
import { query } from './metricas';

export type Posicion = 'armador' | 'opuesto' | 'central' | 'punta' | 'libero';

// La inscripción de un jugador en un equipo para un torneo: es de acá de
// donde salen el número de camiseta y la posición.
export type Plantilla = {
    id: string;
    jugadorId: string;
    equipoId: string;
    torneoId: string;
    numero: number;
    posicion: Posicion;
    esCapitan: boolean;
    desde: string | null;
    hasta: string | null;
};

export type FiltrosPlantilla = {
    equipoId?: string;
    torneoId?: string;
    jugadorId?: string;
};

export function listarPlantillas(filtros: FiltrosPlantilla = {}): Promise<Plantilla[]> {
    return apiGet<Plantilla[]>(`/plantillas${query(filtros)}`);
}

export type NuevaPlantilla = {
    jugadorId: string;
    equipoId: string;
    torneoId: string;
    numero: number;
    posicion: Posicion;
    esCapitan?: boolean;
};

// Inscribir a un jugador en un equipo para un torneo.
export function crearPlantilla(datos: NuevaPlantilla): Promise<Plantilla> {
    return apiPost<Plantilla>('/plantillas', datos);
}
