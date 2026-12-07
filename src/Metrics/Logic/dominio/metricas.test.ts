import { describe, it, expect } from 'vitest';
import {
  contar,
  contarPorRotacion,
  contadoresVacios,
  sumarContadores,
  puntosDe,
  totalizarPorJugador,
  totalizarPorEquipo,
  totalizarPorRotacion,
  balanceDePuntos,
  contribucion,
  contribucionPorSet,
} from './metricas.js';
import type {
  Contadores,
  MetricasJugadorPartido,
  MetricasEquipoPartido,
  MetricasRotacion,
} from './metricas.js';
import type { Accion } from './accion.js';

function acc(over: Partial<Accion>): Accion {
  return {
    id: 'a',
    setId: 's1',
    equipoId: 'e1',
    jugadorId: 'j1',
    rally: 1,
    ordenEnRally: 1,
    rotacion: 1,
    tipo: 'ataque',
    resultado: 'punto_directo',
    puntoParaEquipoId: null,
    corrigeAccionId: null,
    registradoEn: new Date(),
    registradoPor: null,
    ...over,
  };
}

describe('contar', () => {
  it('clasifica cada tipo/resultado en su contador', () => {
    const c = contar([
      acc({ tipo: 'ataque', resultado: 'punto_directo' }),
      acc({ tipo: 'ataque', resultado: 'defendido' }),
      acc({ tipo: 'ataque', resultado: 'error' }),
      acc({ tipo: 'saque', resultado: 'ace' }),
      acc({ tipo: 'recepcion', resultado: 'perfecta' }),
      acc({ tipo: 'colocacion', resultado: 'ok' }), // no cuenta
    ]);
    expect(c.ataquesTotales).toBe(3);
    expect(c.ataquesPuntoDirecto).toBe(1);
    expect(c.ataquesDefendidos).toBe(1);
    expect(c.ataquesErrados).toBe(1);
    expect(c.saquesTotales).toBe(1);
    expect(c.aces).toBe(1);
    expect(c.recepcionesTotales).toBe(1);
    expect(c.recepcionesPerfectas).toBe(1);
  });
});

describe('contarPorRotacion', () => {
  it('cuenta ataques y puntos por rotación de un equipo', () => {
    const acciones = [
      acc({ equipoId: 'e1', rotacion: 1, tipo: 'ataque', resultado: 'punto_directo', puntoParaEquipoId: 'e1' }),
      acc({ equipoId: 'e1', rotacion: 1, tipo: 'ataque', resultado: 'defendido' }),
      acc({ equipoId: 'e1', rotacion: 2, tipo: 'ataque', resultado: 'punto_directo', puntoParaEquipoId: 'e1' }),
      acc({ equipoId: 'e2', rotacion: 1, tipo: 'ataque', resultado: 'punto_directo' }), // otro equipo
    ];
    const filas = contarPorRotacion(acciones, 'e1', 'p1');
    expect(filas).toHaveLength(6);
    const r1 = filas.find((f) => f.rotacion === 1)!;
    expect(r1.ataques).toBe(2);
    expect(r1.puntosDirectos).toBe(1);
    expect(r1.puntosTotales).toBe(1);
    const r2 = filas.find((f) => f.rotacion === 2)!;
    expect(r2.ataques).toBe(1);
  });
});

function cont(over: Partial<Contadores> = {}): Contadores {
  return { ...contadoresVacios(), ...over };
}

describe('sumarContadores', () => {
  it('devuelve ceros cuando no hay filas', () => {
    expect(sumarContadores([])).toEqual(contadoresVacios());
  });

  it('suma columna por columna', () => {
    const total = sumarContadores([
      cont({ ataquesTotales: 10, ataquesPuntoDirecto: 4, aces: 1 }),
      cont({ ataquesTotales: 6, ataquesPuntoDirecto: 3, aces: 2 }),
    ]);
    expect(total.ataquesTotales).toBe(16);
    expect(total.ataquesPuntoDirecto).toBe(7);
    expect(total.aces).toBe(3);
    expect(total.bloqueosTotales).toBe(0);
  });

  it('no modifica las filas que recibe', () => {
    const fila = cont({ aces: 5 });
    sumarContadores([fila]);
    expect(fila.aces).toBe(5);
  });
});

describe('puntosDe', () => {
  it('suma remate, ace y bloqueo, y nada más', () => {
    const c = cont({
      ataquesPuntoDirecto: 7,
      aces: 2,
      bloqueosPuntoDirecto: 3,
      ataquesDefendidos: 9,
      defensasExitosas: 11,
    });
    expect(puntosDe(c)).toBe(12);
  });
});

describe('totalizarPorJugador', () => {
  const fila = (jugadorId: string, partidoId: string, over: Partial<Contadores> = {}) =>
    ({
      ...cont(over),
      jugadorId,
      partidoId,
      equipoId: 'e1',
      setsJugados: 3,
    }) as MetricasJugadorPartido;

  it('junta los partidos de cada jugador en una sola fila', () => {
    const totales = totalizarPorJugador([
      fila('j1', 'p1', { ataquesPuntoDirecto: 5 }),
      fila('j1', 'p2', { ataquesPuntoDirecto: 4, aces: 1 }),
      fila('j2', 'p1', { bloqueosPuntoDirecto: 2 }),
    ]);

    expect(totales).toHaveLength(2);
    const j1 = totales.find((t) => t.jugadorId === 'j1')!;
    expect(j1.partidos).toBe(2);
    expect(j1.setsJugados).toBe(6);
    expect(j1.ataquesPuntoDirecto).toBe(9);
    expect(j1.puntos).toBe(10);
  });

  it('devuelve una lista vacía sin filas', () => {
    expect(totalizarPorJugador([])).toEqual([]);
  });
});

describe('totalizarPorEquipo', () => {
  it('cuenta los partidos y suma los contadores', () => {
    const filas = [
      { ...cont({ aces: 3 }), equipoId: 'e1', partidoId: 'p1' },
      { ...cont({ aces: 2 }), equipoId: 'e1', partidoId: 'p2' },
    ] as MetricasEquipoPartido[];

    const [total] = totalizarPorEquipo(filas);
    expect(total!.partidos).toBe(2);
    expect(total!.aces).toBe(5);
    expect(total!.puntos).toBe(5);
  });
});

describe('totalizarPorRotacion', () => {
  const fila = (rotacion: number, partidoId: string, ataques: number, puntosDirectos: number) =>
    ({ equipoId: 'e1', partidoId, rotacion, ataques, puntosDirectos, puntosTotales: puntosDirectos }) as MetricasRotacion;

  it('siempre devuelve las 6 rotaciones del equipo', () => {
    const totales = totalizarPorRotacion([fila(1, 'p1', 10, 5)]);
    expect(totales).toHaveLength(6);
    expect(totales.map((t) => t.rotacion)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(totales.find((t) => t.rotacion === 4)!.ataques).toBe(0);
  });

  it('suma la misma rotación a través de los partidos', () => {
    const totales = totalizarPorRotacion([fila(3, 'p1', 8, 4), fila(3, 'p2', 6, 3)]);
    const r3 = totales.find((t) => t.rotacion === 3)!;
    expect(r3.ataques).toBe(14);
    expect(r3.puntosDirectos).toBe(7);
    expect(r3.partidos).toBe(2);
  });

  it('separa las rotaciones de cada equipo', () => {
    const totales = totalizarPorRotacion([
      fila(1, 'p1', 10, 5),
      { ...fila(1, 'p1', 7, 2), equipoId: 'e2' },
    ]);
    expect(totales).toHaveLength(12);
    expect(totales.find((t) => t.equipoId === 'e2' && t.rotacion === 1)!.ataques).toBe(7);
  });
});

describe('balanceDePuntos', () => {
  it('resta lo regalado a lo anotado', () => {
    const c = cont({
      ataquesPuntoDirecto: 10,
      aces: 2,
      bloqueosPuntoDirecto: 3,
      ataquesErrados: 4,
      saquesErrados: 2,
      bloqueosErrados: 1,
      recepcionesErradas: 1,
      colocacionesErradas: 1,
    });
    expect(balanceDePuntos(c)).toBe(15 - 9);
  });

  it('puede ser negativo', () => {
    expect(balanceDePuntos(cont({ ataquesErrados: 3 }))).toBe(-3);
  });

  it('ignora lo que no cierra el rally', () => {
    const c = cont({ ataquesDefendidos: 20, saquesRecibidos: 20, colocacionesOk: 50 });
    expect(balanceDePuntos(c)).toBe(0);
  });
});

describe('contribucion', () => {
  it('cuenta los puntos del marcador a peso completo', () => {
    expect(contribucion(cont({ ataquesPuntoDirecto: 3 }))).toBe(3);
    expect(contribucion(cont({ ataquesErrados: 3 }))).toBe(-3);
    expect(contribucion(cont({ aces: 2, saquesErrados: 1 }))).toBe(1);
  });

  it('paga medio punto por habilitar la jugada', () => {
    expect(contribucion(cont({ recepcionesPerfectas: 4 }))).toBe(2);
    expect(contribucion(cont({ defensasExitosas: 4 }))).toBe(2);
  });

  it('no premia la recepción que deja al equipo fuera de sistema', () => {
    expect(contribucion(cont({ recepcionesFueraSistema: 10 }))).toBe(0);
  });

  // La defensa fallida es como registramos el remate del rival en la
  // captura de un solo equipo: no es culpa de quien defiende.
  it('no castiga la defensa fallida', () => {
    const fallidas = cont({ defensasTotales: 10, defensasExitosas: 0 });
    expect(contribucion(fallidas)).toBe(0);
  });

  it('cobra el ace en contra como punto regalado', () => {
    expect(contribucion(cont({ recepcionesErradas: 2 }))).toBe(-2);
  });

  // El peso bajo de la colocación es a propósito: es la acción más
  // frecuente de la cancha y con un peso alto dominaría por volumen.
  it('pesa la colocación limpia muy por debajo de un punto', () => {
    expect(contribucion(cont({ colocacionesOk: 10 }))).toBeCloseTo(1);
    expect(contribucion(cont({ colocacionesErradas: 1 }))).toBe(-1);
  });

  it('equilibra los perfiles en lugar de premiar una sola destreza', () => {
    // Dos sets de una atacante y de una líbero con números realistas:
    // ninguna debería sacarle varias veces a la otra.
    const atacante = cont({
      ataquesTotales: 9, ataquesPuntoDirecto: 4, ataquesErrados: 1,
      bloqueosPuntoDirecto: 1, bloqueosDefendidos: 1, saquesTotales: 2, saquesErrados: 1,
    });
    const libero = cont({
      recepcionesTotales: 9, recepcionesPerfectas: 6, recepcionesFueraSistema: 2,
      recepcionesErradas: 1, defensasTotales: 5, defensasExitosas: 4,
    });
    const a = contribucionPorSet(atacante, 2);
    const l = contribucionPorSet(libero, 2);
    expect(a).toBeGreaterThan(0);
    expect(l).toBeGreaterThan(0);
    expect(Math.max(a, l) / Math.min(a, l)).toBeLessThan(1.5);
  });
});

describe('contribucionPorSet', () => {
  it('divide entre los sets jugados', () => {
    expect(contribucionPorSet(cont({ ataquesPuntoDirecto: 6 }), 3)).toBe(2);
  });

  it('devuelve cero sin sets jugados, en vez de dividir entre cero', () => {
    expect(contribucionPorSet(cont({ ataquesPuntoDirecto: 6 }), 0)).toBe(0);
  });
});
