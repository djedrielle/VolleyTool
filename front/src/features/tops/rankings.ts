import type { TotalesJugador } from '../../api/metricas';
import { pct } from '../metricas/calculos';

// Cada top es una definición de datos, no una pantalla aparte: qué se
// ordena, sobre qué volumen se exige un mínimo y qué columnas se
// muestran de contexto. Así los ocho rankings comparten una sola tabla.
export type Ranking = {
    id: string;
    nombre: string;
    descripcion: string;
    valor: (t: TotalesJugador) => number;
    formato: (v: number) => string;
    etiquetaValor: string;
    // Sobre qué se mide la participación mínima. Sin esto, una jugadora
    // con 1 de 1 encabezaría cualquier ranking de porcentaje. Las dos
    // formas se declaran a mano: en español no se pluraliza quitando
    // una "s" ("colocaciones" → "colocacione").
    volumen: (t: TotalesJugador) => number;
    unidad: { uno: string; varios: string };
    columnas: { eti: string; texto: (t: TotalesJugador) => string }[];
};

const dec = (v: number) => (Math.round(v * 100) / 100).toFixed(2);
const firmado = (v: number) => (v > 0 ? `+${v}` : `${v}`);
const porc = (v: number) => `${v}%`;

export const RANKINGS: Ranking[] = [
    {
        id: 'mvp',
        nombre: 'MVP',
        descripcion:
            'Contribución total por set: los puntos que anota y regala, más el trabajo que no sale en el marcador (recepción, defensa, bloqueo que toca y colocación).',
        valor: (t) => t.contribucionPorSet,
        formato: dec,
        etiquetaValor: 'Índice / set',
        volumen: (t) => t.setsJugados,
        unidad: { uno: 'set', varios: 'sets' },
        columnas: [
            { eti: 'Sets', texto: (t) => `${t.setsJugados}` },
            { eti: 'Balance', texto: (t) => firmado(t.balance) },
            { eti: 'Puntos', texto: (t) => `${t.puntos}` },
        ],
    },
    {
        id: 'anotadores',
        nombre: 'Máximo anotador',
        descripcion:
            'Balance de puntos: lo que anotó (remate, ace y bloqueo) menos lo que regaló por error. Puro marcador.',
        valor: (t) => t.balance,
        formato: firmado,
        etiquetaValor: 'Balance',
        volumen: (t) => t.setsJugados,
        unidad: { uno: 'set', varios: 'sets' },
        columnas: [
            { eti: 'Puntos', texto: (t) => `${t.puntos}` },
            {
                eti: 'Errores',
                texto: (t) =>
                    `${t.ataquesErrados + t.saquesErrados + t.bloqueosErrados + t.recepcionesErradas + t.colocacionesErradas}`,
            },
            { eti: 'Sets', texto: (t) => `${t.setsJugados}` },
        ],
    },
    {
        id: 'atacantes',
        nombre: 'Atacantes',
        descripcion: 'Eficiencia de ataque: puntos menos errores sobre el total de remates.',
        valor: (t) => pct(t.ataquesPuntoDirecto - t.ataquesErrados, t.ataquesTotales),
        formato: porc,
        etiquetaValor: 'Eficiencia',
        volumen: (t) => t.ataquesTotales,
        unidad: { uno: 'remate', varios: 'remates' },
        columnas: [
            { eti: 'Puntos', texto: (t) => `${t.ataquesPuntoDirecto}` },
            { eti: 'Remates', texto: (t) => `${t.ataquesTotales}` },
            { eti: 'Errores', texto: (t) => `${t.ataquesErrados}` },
        ],
    },
    {
        id: 'bloqueadores',
        nombre: 'Bloqueadores',
        descripcion: 'Puntos de bloqueo por set.',
        valor: (t) => (t.setsJugados ? t.bloqueosPuntoDirecto / t.setsJugados : 0),
        formato: dec,
        etiquetaValor: 'Puntos / set',
        volumen: (t) => t.setsJugados,
        unidad: { uno: 'set', varios: 'sets' },
        columnas: [
            { eti: 'Puntos', texto: (t) => `${t.bloqueosPuntoDirecto}` },
            { eti: 'Tocados', texto: (t) => `${t.bloqueosDefendidos}` },
            { eti: 'Sets', texto: (t) => `${t.setsJugados}` },
        ],
    },
    {
        id: 'sacadores',
        nombre: 'Sacadores',
        descripcion: 'Aces por set, con los errores de saque al lado: sacar fuerte cuesta.',
        valor: (t) => (t.setsJugados ? t.aces / t.setsJugados : 0),
        formato: dec,
        etiquetaValor: 'Aces / set',
        volumen: (t) => t.saquesTotales,
        unidad: { uno: 'saque', varios: 'saques' },
        columnas: [
            { eti: 'Aces', texto: (t) => `${t.aces}` },
            { eti: 'Errores', texto: (t) => `${t.saquesErrados}` },
            { eti: 'Saques', texto: (t) => `${t.saquesTotales}` },
        ],
    },
    {
        id: 'receptores',
        nombre: 'Receptores',
        descripcion: 'Eficiencia de recepción: perfectas menos erradas sobre el total.',
        valor: (t) => pct(t.recepcionesPerfectas - t.recepcionesErradas, t.recepcionesTotales),
        formato: porc,
        etiquetaValor: 'Eficiencia',
        volumen: (t) => t.recepcionesTotales,
        unidad: { uno: 'recepción', varios: 'recepciones' },
        columnas: [
            { eti: '% perfecta', texto: (t) => `${pct(t.recepcionesPerfectas, t.recepcionesTotales)}%` },
            { eti: 'Perfectas', texto: (t) => `${t.recepcionesPerfectas}` },
            { eti: 'Erradas', texto: (t) => `${t.recepcionesErradas}` },
        ],
    },
    {
        id: 'defensores',
        nombre: 'Defensores',
        descripcion: 'Balones levantados por set.',
        valor: (t) => (t.setsJugados ? t.defensasExitosas / t.setsJugados : 0),
        formato: dec,
        etiquetaValor: 'Defensas / set',
        volumen: (t) => t.setsJugados,
        unidad: { uno: 'set', varios: 'sets' },
        columnas: [
            { eti: 'Exitosas', texto: (t) => `${t.defensasExitosas}` },
            { eti: 'Intentos', texto: (t) => `${t.defensasTotales}` },
            { eti: 'Sets', texto: (t) => `${t.setsJugados}` },
        ],
    },
    {
        id: 'colocadores',
        nombre: 'Colocadores',
        descripcion:
            'Colocaciones limpias por set: quién conduce el ataque y con qué limpieza. Lo que hacen sus atacantes con esos balones todavía no se puede atribuir.',
        valor: (t) => (t.setsJugados ? t.colocacionesOk / t.setsJugados : 0),
        formato: dec,
        etiquetaValor: 'Limpias / set',
        volumen: (t) => t.colocacionesTotales,
        unidad: { uno: 'colocación', varios: 'colocaciones' },
        columnas: [
            { eti: '% limpias', texto: (t) => `${pct(t.colocacionesOk, t.colocacionesTotales)}%` },
            { eti: 'Limpias', texto: (t) => `${t.colocacionesOk}` },
            { eti: 'Erradas', texto: (t) => `${t.colocacionesErradas}` },
        ],
    },
];

// El mínimo de participación es RELATIVO al puntero, no un número fijo:
// un piso absoluto dejaría la tabla vacía en un torneo que apenas
// arranca, y uno muy bajo dejaría pasar ruido en uno ya avanzado.
export function minimoDe(volumenes: number[]): number {
    const mayor = Math.max(0, ...volumenes);
    return Math.max(1, Math.ceil(mayor * 0.25));
}

// Ordena y filtra: fuera quienes no llegan al mínimo de participación.
export function ordenar(ranking: Ranking, totales: TotalesJugador[]) {
    const minimo = minimoDe(totales.map(ranking.volumen));
    const filas = totales
        .filter((t) => ranking.volumen(t) >= minimo)
        .sort((a, b) => ranking.valor(b) - ranking.valor(a));
    return { filas, minimo };
}
