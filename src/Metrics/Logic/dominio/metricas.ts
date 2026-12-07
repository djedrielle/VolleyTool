import type { Accion } from './accion.js';

// Las fórmulas de conteo: dado un conjunto de acciones, producir los
// agregados. Código puro, sin base de datos — es el núcleo de Metrics y
// lo más importante de probar. Las claves calcan las columnas del
// esquema (camelCase ↔ snake_case).

// Los 18 contadores de metricas_jugador_partido / metricas_equipo_partido.
export interface Contadores {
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
}

export function contadoresVacios(): Contadores {
  return {
    ataquesTotales: 0,
    ataquesPuntoDirecto: 0,
    ataquesDefendidos: 0,
    ataquesErrados: 0,
    bloqueosTotales: 0,
    bloqueosPuntoDirecto: 0,
    bloqueosDefendidos: 0,
    bloqueosErrados: 0,
    saquesTotales: 0,
    aces: 0,
    saquesRecibidos: 0,
    saquesErrados: 0,
    defensasTotales: 0,
    defensasExitosas: 0,
    recepcionesTotales: 0,
    recepcionesPerfectas: 0,
    recepcionesFueraSistema: 0,
    recepcionesErradas: 0,
    colocacionesTotales: 0,
    colocacionesOk: 0,
    colocacionesErradas: 0,
  };
}

// Recorre las acciones una sola vez y las clasifica.
export function contar(acciones: Accion[]): Contadores {
  const c = contadoresVacios();
  for (const a of acciones) {
    switch (a.tipo) {
      case 'ataque':
        c.ataquesTotales++;
        if (a.resultado === 'punto_directo') c.ataquesPuntoDirecto++;
        else if (a.resultado === 'defendido') c.ataquesDefendidos++;
        else if (a.resultado === 'error') c.ataquesErrados++;
        break;
      case 'bloqueo':
        c.bloqueosTotales++;
        if (a.resultado === 'punto_directo') c.bloqueosPuntoDirecto++;
        else if (a.resultado === 'defendido') c.bloqueosDefendidos++;
        else if (a.resultado === 'error') c.bloqueosErrados++;
        break;
      case 'saque':
        c.saquesTotales++;
        if (a.resultado === 'ace') c.aces++;
        else if (a.resultado === 'recibido') c.saquesRecibidos++;
        else if (a.resultado === 'error') c.saquesErrados++;
        break;
      case 'defensa':
        c.defensasTotales++;
        if (a.resultado === 'exitosa') c.defensasExitosas++;
        break;
      case 'recepcion':
        c.recepcionesTotales++;
        if (a.resultado === 'perfecta') c.recepcionesPerfectas++;
        else if (a.resultado === 'fuera_sistema') c.recepcionesFueraSistema++;
        else if (a.resultado === 'error') c.recepcionesErradas++;
        break;
      case 'colocacion':
        c.colocacionesTotales++;
        if (a.resultado === 'ok') c.colocacionesOk++;
        else if (a.resultado === 'error') c.colocacionesErradas++;
        break;
    }
  }
  return c;
}

// Efectividad de ataque por rotación (el diferenciador del producto).
export interface MetricasRotacion {
  equipoId: string;
  partidoId: string;
  rotacion: number;
  ataques: number;
  puntosDirectos: number;
  puntosTotales: number;
}

// Para las 6 rotaciones de un equipo. `puntosTotales` cuenta los puntos
// que el equipo cerró con sus propias acciones en esa rotación (los
// puntos por error rival no se atribuyen a una rotación por ahora).
export function contarPorRotacion(
  acciones: Accion[],
  equipoId: string,
  partidoId: string,
): MetricasRotacion[] {
  const filas: MetricasRotacion[] = [];
  for (let rotacion = 1; rotacion <= 6; rotacion++) {
    const delEquipo = acciones.filter((a) => a.equipoId === equipoId && a.rotacion === rotacion);
    filas.push({
      equipoId,
      partidoId,
      rotacion,
      ataques: delEquipo.filter((a) => a.tipo === 'ataque').length,
      puntosDirectos: delEquipo.filter((a) => a.tipo === 'ataque' && a.resultado === 'punto_directo').length,
      puntosTotales: delEquipo.filter((a) => a.puntoParaEquipoId === equipoId).length,
    });
  }
  return filas;
}

// Agregados por jugador y por equipo en un partido (los 18 contadores más
// las llaves).
export interface MetricasJugadorPartido extends Contadores {
  jugadorId: string;
  partidoId: string;
  equipoId: string;
  setsJugados: number;
}

export interface MetricasEquipoPartido extends Contadores {
  equipoId: string;
  partidoId: string;
}

/* ---------------------------- TOTALES ----------------------------
   Los agregados se guardan POR PARTIDO, que es el grano en que se
   calculan. Pero casi toda la plataforma pregunta por el TORNEO: la
   ficha del jugador, el rendimiento del equipo, la tabla de máximas
   anotadoras. Sumar esas filas es aritmética pura, así que vive acá y
   no en SQL: se prueba sin base de datos y sirve sobre cualquier
   conjunto de filas (un torneo, una temporada, toda la carrera). */

export function sumarContadores(filas: Contadores[]): Contadores {
  const total = contadoresVacios();
  for (const f of filas) {
    for (const clave of Object.keys(total) as (keyof Contadores)[]) {
      total[clave] += f[clave];
    }
  }
  return total;
}

// Los puntos que anota alguien son los que cierra con sus propias
// acciones: remate, ace y bloqueo. Los puntos por error del rival no se
// le atribuyen a nadie, igual que en contarPorRotacion.
export function puntosDe(c: Contadores): number {
  return c.ataquesPuntoDirecto + c.aces + c.bloqueosPuntoDirecto;
}

export interface TotalesJugador extends Contadores {
  jugadorId: string;
  equipoId: string;
  partidos: number;
  setsJugados: number;
  puntos: number;
  // Las dos medidas de valor viajan ya calculadas para que todos los
  // clientes ordenen por lo mismo (ver balanceDePuntos / contribucion).
  balance: number;
  contribucion: number;
  contribucionPorSet: number;
}

function agrupar<T>(filas: T[], llave: (f: T) => string): Map<string, T[]> {
  const grupos = new Map<string, T[]>();
  for (const f of filas) {
    const suyas = grupos.get(llave(f));
    if (suyas) suyas.push(f);
    else grupos.set(llave(f), [f]);
  }
  return grupos;
}

export function totalizarPorJugador(filas: MetricasJugadorPartido[]): TotalesJugador[] {
  return [...agrupar(filas, (f) => f.jugadorId)].map(([jugadorId, suyas]) => {
    const contadores = sumarContadores(suyas);
    const setsJugados = suyas.reduce((n, f) => n + f.setsJugados, 0);
    return {
      ...contadores,
      jugadorId,
      // Dentro de un torneo el equipo es siempre el mismo; si las filas
      // cruzan torneos, queda el del último partido de la lista.
      equipoId: suyas[suyas.length - 1]!.equipoId,
      partidos: suyas.length,
      setsJugados,
      puntos: puntosDe(contadores),
      balance: balanceDePuntos(contadores),
      contribucion: contribucion(contadores),
      contribucionPorSet: contribucionPorSet(contadores, setsJugados),
    };
  });
}

export interface TotalesEquipo extends Contadores {
  equipoId: string;
  partidos: number;
  puntos: number;
}

export function totalizarPorEquipo(filas: MetricasEquipoPartido[]): TotalesEquipo[] {
  return [...agrupar(filas, (f) => f.equipoId)].map(([equipoId, suyas]) => {
    const contadores = sumarContadores(suyas);
    return { ...contadores, equipoId, partidos: suyas.length, puntos: puntosDe(contadores) };
  });
}

export interface TotalesRotacion {
  equipoId: string;
  rotacion: number;
  ataques: number;
  puntosDirectos: number;
  puntosTotales: number;
  partidos: number;
}

// Siempre devuelve las 6 rotaciones de cada equipo, aunque alguna no
// tenga datos: el gráfico de barras necesita las 6 columnas para que se
// pueda comparar de un vistazo.
export function totalizarPorRotacion(filas: MetricasRotacion[]): TotalesRotacion[] {
  const totales: TotalesRotacion[] = [];
  for (const [equipoId, suyas] of agrupar(filas, (f) => f.equipoId)) {
    for (let rotacion = 1; rotacion <= 6; rotacion++) {
      const deLaRotacion = suyas.filter((f) => f.rotacion === rotacion);
      totales.push({
        equipoId,
        rotacion,
        ataques: deLaRotacion.reduce((n, f) => n + f.ataques, 0),
        puntosDirectos: deLaRotacion.reduce((n, f) => n + f.puntosDirectos, 0),
        puntosTotales: deLaRotacion.reduce((n, f) => n + f.puntosTotales, 0),
        partidos: deLaRotacion.length,
      });
    }
  }
  return totales;
}

/* ------------------------ VALOR DE UNA JUGADORA ------------------------
   Dos medidas, porque responden preguntas distintas. */

// 1) BALANCE DE PUNTOS: puro marcador, sin pesos que discutir. Lo que
// anotó menos lo que regaló. Es la medida del "máximo anotador".
export function balanceDePuntos(c: Contadores): number {
  const anotados = c.ataquesPuntoDirecto + c.aces + c.bloqueosPuntoDirecto;
  const regalados =
    c.ataquesErrados +
    c.saquesErrados +
    c.bloqueosErrados +
    c.recepcionesErradas +
    c.colocacionesErradas;
  return anotados - regalados;
}

/* 2) ÍNDICE DE CONTRIBUCIÓN: el valor total de una jugadora, incluido el
   trabajo que no aparece en el marcador. El criterio de los pesos es

     1.00  ganar o regalar el rally
     0.50  habilitarlo (una recepción perfecta, una defensa levantada)
     0.25  estorbarlo (un bloqueo que toca y deja defender)
     0.10  la colocación limpia

   La colocación vale menos por unidad A PROPÓSITO: es la acción más
   frecuente de la cancha (una armadora toca ~10 veces por set contra las
   ~3 recepciones de una receptora), así que con un peso alto se comería
   el índice por puro volumen. Al 0.10 aporta lo mismo que las demás
   destrezas a lo largo del set.

   La defensa fallida NO se castiga: en la captura de un solo equipo es
   como registramos el remate del rival, y un remate bien puesto no es
   culpa de quien defiende. */
export const PESOS = {
  recepcionPerfecta: 0.5,
  recepcionErrada: -1,
  defensaExitosa: 0.5,
  bloqueoDefendido: 0.25,
  colocacionOk: 0.1,
  colocacionErrada: -1,
} as const;

export function contribucion(c: Contadores): number {
  return (
    (c.ataquesPuntoDirecto - c.ataquesErrados) +
    (c.aces - c.saquesErrados) +
    (c.bloqueosPuntoDirecto - c.bloqueosErrados) +
    PESOS.recepcionPerfecta * c.recepcionesPerfectas +
    PESOS.recepcionErrada * c.recepcionesErradas +
    PESOS.defensaExitosa * c.defensasExitosas +
    PESOS.bloqueoDefendido * c.bloqueosDefendidos +
    PESOS.colocacionOk * c.colocacionesOk +
    PESOS.colocacionErrada * c.colocacionesErradas
  );
}

// Por set es lo que hace comparables a dos jugadoras con distinto tiempo
// en cancha. Sin sets jugados no hay índice que calcular.
export function contribucionPorSet(c: Contadores, setsJugados: number): number {
  return setsJugados > 0 ? contribucion(c) / setsJugados : 0;
}
