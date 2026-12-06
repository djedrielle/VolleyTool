import type {
  MetricasJugadorPartido,
  MetricasEquipoPartido,
  MetricasRotacion,
  TotalesJugador,
  TotalesEquipo,
  TotalesRotacion,
} from '../dominio/metricas.js';
import {
  totalizarPorJugador,
  totalizarPorEquipo,
  totalizarPorRotacion,
} from '../dominio/metricas.js';
import type { FilaClasificacion } from '../dominio/clasificacion.js';
import type { CoreClient } from '../core-client.js';

// Camino de lectura: SOLO lee agregados ya calculados. Nunca toca la
// tabla de acciones ni recalcula nada.
export interface AgregadosLectura {
  metricasJugador(partidoId: string): Promise<MetricasJugadorPartido[]>;
  metricasEquipo(partidoId: string): Promise<MetricasEquipoPartido[]>;
  metricasRotacion(partidoId: string): Promise<MetricasRotacion[]>;
  // Por conjunto de partidos (lo que hay detrás de "en este torneo").
  metricasJugadorDePartidos(partidoIds: string[]): Promise<MetricasJugadorPartido[]>;
  metricasEquipoDePartidos(partidoIds: string[]): Promise<MetricasEquipoPartido[]>;
  metricasRotacionDePartidos(partidoIds: string[]): Promise<MetricasRotacion[]>;
  // Por sujeto, sin filtrar por torneo.
  metricasDeJugador(jugadorId: string): Promise<MetricasJugadorPartido[]>;
  metricasDeEquipo(equipoId: string): Promise<MetricasEquipoPartido[]>;
  rotacionesDeEquipo(equipoId: string): Promise<MetricasRotacion[]>;
}

export interface ClasificacionLectura {
  tablaDeTorneo(torneoId: string): Promise<FilaClasificacion[]>;
  deEquipo(equipoId: string): Promise<FilaClasificacion[]>;
}

export class ConsultasService {
  constructor(
    private readonly agregados: AgregadosLectura,
    private readonly tablas: ClasificacionLectura,
    private readonly core: CoreClient,
  ) {}

  metricasJugador(partidoId: string): Promise<MetricasJugadorPartido[]> {
    return this.agregados.metricasJugador(partidoId);
  }

  metricasEquipo(partidoId: string): Promise<MetricasEquipoPartido[]> {
    return this.agregados.metricasEquipo(partidoId);
  }

  metricasRotacion(partidoId: string): Promise<MetricasRotacion[]> {
    return this.agregados.metricasRotacion(partidoId);
  }

  clasificacion(torneoId: string): Promise<FilaClasificacion[]> {
    return this.tablas.tablaDeTorneo(torneoId);
  }

  // Las filas del equipo en todos los torneos donde tiene resultados. El
  // frontend decide cuál es "el actual" (por temporada) y arma el histórico.
  clasificacionDeEquipo(equipoId: string): Promise<FilaClasificacion[]> {
    return this.tablas.deEquipo(equipoId);
  }

  /* ---- Totales ----
     El torneo no es una columna de las tablas de agregados, así que se
     resuelve en dos pasos: Core dice qué partidos lo componen y los
     agregados se suman sobre esa lista. Sin `torneoId` se suma todo lo
     que el sujeto tenga registrado. */

  private async partidosDe(torneoId: string): Promise<string[]> {
    const partidos = await this.core.partidosDeTorneo(torneoId);
    return partidos.map((p) => p.id);
  }

  // La ficha de un jugador. Devuelve null si todavía no tiene un solo
  // partido proyectado: "sin estadísticas" es un estado normal, no un error.
  async totalesDeJugador(jugadorId: string, torneoId?: string): Promise<TotalesJugador | null> {
    const filas = torneoId
      ? (await this.agregados.metricasJugadorDePartidos(await this.partidosDe(torneoId))).filter(
          (f) => f.jugadorId === jugadorId,
        )
      : await this.agregados.metricasDeJugador(jugadorId);
    return totalizarPorJugador(filas)[0] ?? null;
  }

  // La tabla de máximas anotadoras del torneo, de mayor a menor.
  async tablaDeJugadores(torneoId: string): Promise<TotalesJugador[]> {
    const filas = await this.agregados.metricasJugadorDePartidos(await this.partidosDe(torneoId));
    return totalizarPorJugador(filas).sort((a, b) => b.puntos - a.puntos);
  }

  async totalesDeEquipo(equipoId: string, torneoId?: string): Promise<TotalesEquipo | null> {
    const filas = torneoId
      ? (await this.agregados.metricasEquipoDePartidos(await this.partidosDe(torneoId))).filter(
          (f) => f.equipoId === equipoId,
        )
      : await this.agregados.metricasDeEquipo(equipoId);
    return totalizarPorEquipo(filas)[0] ?? null;
  }

  // El perfil de rotaciones del equipo: las 6, promediadas sobre sus
  // partidos. Es el diferenciador del producto visto de temporada.
  async rotacionesDeEquipo(equipoId: string, torneoId?: string): Promise<TotalesRotacion[]> {
    const filas = torneoId
      ? (await this.agregados.metricasRotacionDePartidos(await this.partidosDe(torneoId))).filter(
          (f) => f.equipoId === equipoId,
        )
      : await this.agregados.rotacionesDeEquipo(equipoId);
    return totalizarPorRotacion(filas);
  }
}
