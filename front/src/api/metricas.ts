import { apiGet } from './client';

// El camino de LECTURA de Metrics: agregados ya calculados, nunca
// acciones crudas. Todo lo que pinta estadísticas en la plataforma sale
// de acá.

// Los 18 contadores que comparten jugador y equipo.
export type Contadores = {
    ataquesTotales: number;
    ataquesPuntoDirecto: number;
    ataquesDefendidos: number;
    ataquesErrados: number;
    bloqueosTotales: number;
    bloqueosPuntoDirecto: number;
    bloqueosDefendidos: number;
    bloqueosErrados: number;
    saquesTotales: number;
    aces: number;
    saquesRecibidos: number;
    saquesErrados: number;
    defensasTotales: number;
    defensasExitosas: number;
    recepcionesTotales: number;
    recepcionesPerfectas: number;
    recepcionesFueraSistema: number;
    recepcionesErradas: number;
    colocacionesTotales: number;
    colocacionesOk: number;
    colocacionesErradas: number;
};

export type MetricasJugadorPartido = Contadores & {
    jugadorId: string;
    partidoId: string;
    equipoId: string;
    setsJugados: number;
};

export type MetricasEquipoPartido = Contadores & {
    equipoId: string;
    partidoId: string;
};

export type MetricasRotacion = {
    equipoId: string;
    partidoId: string;
    rotacion: number;
    ataques: number;
    puntosDirectos: number;
    puntosTotales: number;
};

// Los mismos contadores, pero sumados sobre varios partidos.
export type TotalesJugador = Contadores & {
    jugadorId: string;
    equipoId: string;
    partidos: number;
    setsJugados: number;
    puntos: number;
    // Las dos medidas de valor las calcula el dominio, no la pantalla:
    // así todos los clientes ordenan por lo mismo.
    balance: number;
    contribucion: number;
    contribucionPorSet: number;
};

export type TotalesEquipo = Contadores & {
    equipoId: string;
    partidos: number;
    puntos: number;
};

export type TotalesRotacion = {
    equipoId: string;
    rotacion: number;
    ataques: number;
    puntosDirectos: number;
    puntosTotales: number;
    partidos: number;
};

/* ---- Por partido ---- */

export function metricasJugadoresDePartido(partidoId: string): Promise<MetricasJugadorPartido[]> {
    return apiGet<MetricasJugadorPartido[]>(`/metricas/partidos/${partidoId}/jugadores`);
}

export function metricasEquiposDePartido(partidoId: string): Promise<MetricasEquipoPartido[]> {
    return apiGet<MetricasEquipoPartido[]>(`/metricas/partidos/${partidoId}/equipos`);
}

export function metricasRotacionDePartido(partidoId: string): Promise<MetricasRotacion[]> {
    return apiGet<MetricasRotacion[]>(`/metricas/partidos/${partidoId}/rotaciones`);
}

/* ---- Totales de temporada ---- */

// Sin torneoId suma todo lo que el jugador tenga registrado. Devuelve
// null si todavía no jugó un partido proyectado.
export function totalesDeJugador(
    jugadorId: string,
    torneoId?: string,
): Promise<TotalesJugador | null> {
    return apiGet<TotalesJugador | null>(`/metricas/jugadores/${jugadorId}${query({ torneoId })}`);
}

export function tablaDeJugadores(torneoId: string): Promise<TotalesJugador[]> {
    return apiGet<TotalesJugador[]>(`/metricas/torneos/${torneoId}/jugadores`);
}

export function resumenDeEquipo(
    equipoId: string,
    torneoId?: string,
): Promise<TotalesEquipo | null> {
    return apiGet<TotalesEquipo | null>(
        `/metricas/equipos/${equipoId}/resumen${query({ torneoId })}`,
    );
}

export function rotacionesDeEquipo(
    equipoId: string,
    torneoId?: string,
): Promise<TotalesRotacion[]> {
    return apiGet<TotalesRotacion[]>(
        `/metricas/equipos/${equipoId}/rotaciones${query({ torneoId })}`,
    );
}

// Arma el "?a=1&b=2" saltándose lo que venga vacío. Vive acá porque es
// de la capa de API, no de las pantallas.
export function query(params: Record<string, string | undefined>): string {
    const partes = Object.entries(params).filter(([, v]) => v);
    if (partes.length === 0) return '';
    return '?' + new URLSearchParams(partes as [string, string][]).toString();
}
