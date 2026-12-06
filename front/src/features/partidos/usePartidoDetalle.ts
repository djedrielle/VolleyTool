import { useState, useEffect } from 'react';
import { obtenerPartido, type Partido } from '../../api/partidos';
import { setsDePartido, type SetPartido } from '../../api/captura';
import {
    metricasEquiposDePartido,
    metricasJugadoresDePartido,
    metricasRotacionDePartido,
    type MetricasEquipoPartido,
    type MetricasJugadorPartido,
    type MetricasRotacion,
} from '../../api/metricas';

// Todo lo que la ficha de un partido necesita, pedido en paralelo. Las
// métricas pueden venir vacías y eso no es un error: un partido
// programado todavía no tiene nada que contar.
export function usePartidoDetalle(partidoId: string) {
    const [partido, setPartido] = useState<Partido | null>(null);
    const [sets, setSets] = useState<SetPartido[]>([]);
    const [equipos, setEquipos] = useState<MetricasEquipoPartido[]>([]);
    const [jugadores, setJugadores] = useState<MetricasJugadorPartido[]>([]);
    const [rotaciones, setRotaciones] = useState<MetricasRotacion[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        setError(null);
        (async () => {
            try {
                const [p, s, me, mj, mr] = await Promise.all([
                    obtenerPartido(partidoId),
                    setsDePartido(partidoId),
                    metricasEquiposDePartido(partidoId),
                    metricasJugadoresDePartido(partidoId),
                    metricasRotacionDePartido(partidoId),
                ]);
                setPartido(p);
                setSets(s);
                setEquipos(me);
                setJugadores(mj);
                setRotaciones(mr);
            } catch (e) {
                setError((e as Error).message);
            } finally {
                setCargando(false);
            }
        })();
    }, [partidoId]);

    return { partido, sets, equipos, jugadores, rotaciones, cargando, error };
}
