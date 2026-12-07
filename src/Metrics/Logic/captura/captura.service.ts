import type { Accion, NuevaAccion, AccionEntrante } from '../dominio/accion.js';
import { validarNuevaAccion, accionesVigentes } from '../dominio/accion.js';
import type { SetPartido, NuevoSet } from '../dominio/set-partido.js';
import { validarNuevoSet } from '../dominio/set-partido.js';
import type {
  Alineacion,
  NuevaAlineacion,
  JugadorAlineado,
  PosicionEnCancha,
} from '../dominio/alineacion.js';
import {
  validarAlineacion,
  rotacionActual,
  rotacionRelativa,
  zonaInicialArmador,
  posicionesEnCancha,
} from '../dominio/alineacion.js';
import type { CoreClient } from '../core-client.js';
import { ErrorValidacion, NoEncontrado } from '../../../shared/errors.js';

// Puerto append-only: registrar y leer, nada de editar/borrar.
export interface AccionRepo {
  anexar(datos: NuevaAccion): Promise<Accion>;
  listarPorSet(setId: string): Promise<Accion[]>;
}

export interface AlineacionRepo {
  // Reemplaza la alineación del equipo en ese set (se puede corregir
  // mientras el set siga abierto).
  declarar(setId: string, equipoId: string, jugadores: JugadorAlineado[]): Promise<Alineacion[]>;
  listarPorSet(setId: string): Promise<Alineacion[]>;
  // Un cambio: el que sale queda marcado y el que entra hereda su lugar
  // en el giro. Las dos cosas, juntas.
  sustituir(saleId: string, rally: number, entra: NuevaAlineacion): Promise<Alineacion>;
}

export interface SetPartidoRepo {
  crear(datos: NuevoSet): Promise<SetPartido>;
  obtener(id: string): Promise<SetPartido | null>;
  listarPorPartido(partidoId: string): Promise<SetPartido[]>;
  listarPorPartidos(partidoIds: string[]): Promise<SetPartido[]>;
  cerrar(
    id: string,
    marcador: { puntosCasa: number; puntosVisita: number },
  ): Promise<SetPartido | null>;
  reabrir(id: string): Promise<SetPartido | null>;
}

// La captura dispara la proyección al cerrar el set (la flecha
// captura → proyeccion del diseño). Solo necesita esa capacidad.
export interface Proyector {
  proyectarPartido(partidoId: string): Promise<unknown>;
}

// Camino de escritura: conduce el partido en vivo. Escribe la verdad
// cruda (abre sets, anexa acciones, deshace) y, al cerrar, delega el
// cálculo al proyector.
export class CapturaService {
  constructor(
    private readonly acciones: AccionRepo,
    private readonly sets: SetPartidoRepo,
    private readonly alineaciones: AlineacionRepo,
    private readonly proyector: Proyector,
    private readonly core: CoreClient,
  ) {}

  // Quiénes juegan el partido. Es lo que necesita el controller para
  // decidir si quien captura tiene derecho a tocar este set: el rol
  // `equipo` solo puede con los partidos de su propio equipo.
  async equiposDelPartido(partidoId: string): Promise<string[]> {
    const partido = await this.core.obtenerPartido(partidoId);
    if (!partido) throw new NoEncontrado('Partido', partidoId);
    return [partido.equipoCasaId, partido.equipoVisitaId];
  }

  async equiposDelSet(setId: string): Promise<string[]> {
    const set = await this.sets.obtener(setId);
    if (!set) throw new NoEncontrado('Set', setId);
    return this.equiposDelPartido(set.partidoId);
  }

  async abrirSet(datos: NuevoSet): Promise<SetPartido> {
    const errores = validarNuevoSet(datos);
    if (errores.length) throw new ErrorValidacion(errores);
    return this.sets.crear(datos);
  }

  setsDePartido(partidoId: string): Promise<SetPartido[]> {
    return this.sets.listarPorPartido(partidoId);
  }

  setsDePartidos(partidoIds: string[]): Promise<SetPartido[]> {
    return this.sets.listarPorPartidos(partidoIds);
  }

  // La rotación se puede mandar, pero lo normal es omitirla: se deduce
  // de los puntos que lleva el set. Se guarda concreta en la acción
  // porque es el estado en el momento de capturarla.
  async registrarAccion(datos: AccionEntrante): Promise<Accion> {
    const set = await this.sets.obtener(datos.setId);
    if (!set) throw new NoEncontrado('Set', datos.setId);
    if (set.cerrado)
      throw new ErrorValidacion(['El set ya está cerrado; no admite más acciones.']);

    const completa: NuevaAccion = {
      ...datos,
      rotacion: datos.rotacion ?? (await this.rotacionDe(datos.setId, datos.equipoId)),
    };
    const errores = validarNuevaAccion(completa);
    if (errores.length) throw new ErrorValidacion(errores);

    return this.acciones.anexar(completa);
  }

  // La rotación del equipo, anclada a la zona del armador si la alineación
  // lo declara. Sin alineación cae en la relativa (arranca en 1).
  private async rotacionDe(setId: string, equipoId: string): Promise<number> {
    const [vigentes, alineacion] = await Promise.all([
      this.acciones.listarPorSet(setId).then(accionesVigentes),
      this.alineaciones.listarPorSet(setId),
    ]);
    return rotacionActual(equipoId, vigentes, zonaInicialArmador(alineacion, equipoId));
  }

  accionesDeSet(setId: string): Promise<Accion[]> {
    return this.acciones.listarPorSet(setId);
  }

  // Los 6 titulares con su posición de arranque (más el líbero, si hay).
  // Esa formación es, por definición, la rotación 1 del equipo en el set.
  async declararAlineacion(
    setId: string,
    equipoId: string,
    jugadores: JugadorAlineado[],
  ): Promise<Alineacion[]> {
    const set = await this.obtenerSet(setId);
    if (set.cerrado) throw new ErrorValidacion(['El set ya está cerrado.']);

    const errores = validarAlineacion(jugadores);
    if (errores.length) throw new ErrorValidacion(errores);

    return this.alineaciones.declarar(setId, equipoId, jugadores);
  }

  alineacionDeSet(setId: string): Promise<Alineacion[]> {
    return this.alineaciones.listarPorSet(setId);
  }

  // Un cambio: el que entra hereda la posición del que sale, porque lo
  // que gira es el lugar, no la persona.
  async sustituir(
    setId: string,
    equipoId: string,
    datos: { saleJugadorId: string; entraJugadorId: string; rally: number },
  ): Promise<Alineacion> {
    const set = await this.obtenerSet(setId);
    if (set.cerrado) throw new ErrorValidacion(['El set ya está cerrado.']);
    if (!Number.isInteger(datos.rally) || datos.rally < 1)
      throw new ErrorValidacion(['El rally del cambio debe ser un entero positivo.']);

    const alineacion = await this.alineaciones.listarPorSet(setId);
    const sale = alineacion.find(
      (a) =>
        a.equipoId === equipoId &&
        a.jugadorId === datos.saleJugadorId &&
        a.saleEnRally == null,
    );
    if (!sale) throw new ErrorValidacion(['El jugador que sale no está en cancha.']);
    if (alineacion.some((a) => a.jugadorId === datos.entraJugadorId))
      throw new ErrorValidacion([
        'Ese jugador ya figura en el set; el reingreso todavía no se modela.',
      ]);

    return this.alineaciones.sustituir(sale.id, datos.rally, {
      setId,
      equipoId,
      jugadorId: datos.entraJugadorId,
      posicionInicial: sale.posicionInicial,
      esArmador: sale.esArmador,
      esLibero: sale.esLibero,
      entraEnRally: datos.rally,
      saleEnRally: null,
    });
  }

  // La foto de la cancha ahora mismo: en qué rotación va cada equipo y
  // dónde está parado cada quien. Es lo que la app de captura necesita
  // para mostrar la cancha en vez de pedir ids a mano.
  async cancha(setId: string): Promise<
    { equipoId: string; rally: number; rotacion: number; jugadores: PosicionEnCancha[] }[]
  > {
    await this.obtenerSet(setId);

    const vigentes = accionesVigentes(await this.acciones.listarPorSet(setId));
    const alineacion = await this.alineaciones.listarPorSet(setId);

    return [...new Set(alineacion.map((a) => a.equipoId))].map((equipoId) => {
      const suya = alineacion.filter((a) => a.equipoId === equipoId);
      // Cada equipo va por su propia planilla, así que también va por su
      // propio rally: si uno captura más rápido que el otro, no se
      // arrastran entre sí.
      const propias = vigentes.filter((a) => a.equipoId === equipoId);
      const rally = propias.length ? Math.max(...propias.map((a) => a.rally)) : 1;
      const relativa = rotacionRelativa(equipoId, vigentes);
      const rotacion = rotacionActual(equipoId, vigentes, zonaInicialArmador(suya, equipoId));
      return { equipoId, rally, rotacion, jugadores: posicionesEnCancha(suya, relativa, rally) };
    });
  }

  private async obtenerSet(setId: string): Promise<SetPartido> {
    const set = await this.sets.obtener(setId);
    if (!set) throw new NoEncontrado('Set', setId);
    return set;
  }

  // Deshacer = anular la última acción vigente del set anexando una fila
  // que la referencia. No se edita ni se borra nada (append-only).
  // Va por equipo: con los dos capturando el mismo set, deshacer "la
  // última del set" podría borrarle la jugada al rival.
  async deshacer(setId: string, equipoId: string, registradoPor: string | null): Promise<Accion> {
    const set = await this.sets.obtener(setId);
    if (!set) throw new NoEncontrado('Set', setId);
    if (set.cerrado) throw new ErrorValidacion(['El set está cerrado; no se puede deshacer.']);

    const vigentes = accionesVigentes(await this.acciones.listarPorSet(setId));
    const ultima = vigentes.filter((a) => a.equipoId === equipoId).at(-1);
    if (!ultima) throw new ErrorValidacion(['No hay acciones que deshacer en este set.']);

    return this.acciones.anexar({
      setId: ultima.setId,
      equipoId: ultima.equipoId,
      jugadorId: ultima.jugadorId,
      rally: ultima.rally,
      ordenEnRally: ultima.ordenEnRally,
      rotacion: ultima.rotacion,
      tipo: ultima.tipo,
      resultado: ultima.resultado,
      puntoParaEquipoId: ultima.puntoParaEquipoId,
      corrigeAccionId: ultima.id,
      registradoPor,
    });
  }

  // Cerrar el set: fija el marcador, lo marca cerrado y dispara el
  // proyector para recalcular los agregados del partido.
  async cerrarSet(
    setId: string,
    marcador: { puntosCasa?: number; puntosVisita?: number },
  ): Promise<SetPartido> {
    const set = await this.sets.obtener(setId);
    if (!set) throw new NoEncontrado('Set', setId);
    // El set se cierra una sola vez. Con los dos equipos capturando, el
    // segundo en cerrar pisaría el marcador del primero sin que nadie
    // se entere; mejor avisar. Para corregirlo está `reabrirSet`.
    if (set.cerrado) throw new ErrorValidacion(['El set ya fue cerrado.']);

    const cerrado = await this.sets.cerrar(setId, {
      puntosCasa: marcador.puntosCasa ?? set.puntosCasa,
      puntosVisita: marcador.puntosVisita ?? set.puntosVisita,
    });
    if (!cerrado) throw new NoEncontrado('Set', setId);

    await this.proyector.proyectarPartido(set.partidoId);
    return cerrado;
  }

  // Salida de emergencia del super_admin: si un equipo cerró el set
  // mientras el otro seguía capturando, hay que poder volver a abrirlo.
  async reabrirSet(setId: string): Promise<SetPartido> {
    const set = await this.sets.obtener(setId);
    if (!set) throw new NoEncontrado('Set', setId);
    if (!set.cerrado) return set;

    const reabierto = await this.sets.reabrir(setId);
    if (!reabierto) throw new NoEncontrado('Set', setId);
    return reabierto;
  }
}
