import { useState, useEffect } from 'react';
import { listarEquipos, type Equipo } from '../../api/equipos';
import { listarJugadores } from '../../api/jugadores';
import { listarTorneos, type Torneo } from '../../api/torneos';
import { listarPartidos, type Partido } from '../../api/partidos';
import { clasificacionDeTorneo, type FilaClasificacion } from '../../api/clasificacion';

export type TablaTorneo = {
    torneo: Torneo;
    filas: FilaClasificacion[];
};

function estaCorriendo(t: Torneo, hoy: string): boolean {
    return t.fechaInicio !== null && t.fechaFin !== null && t.fechaInicio <= hoy && hoy <= t.fechaFin;
}

// Todo lo que pinta la portada, pedido en paralelo: es la primera
// pantalla que ve la gente y no debe cargar a pedazos.
export function useInicio() {
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [totalJugadores, setTotalJugadores] = useState(0);
    const [proximos, setProximos] = useState<Partido[]>([]);
    const [ultimos, setUltimos] = useState<Partido[]>([]);
    const [totalFinalizados, setTotalFinalizados] = useState(0);
    const [enCurso, setEnCurso] = useState(0);
    const [tablas, setTablas] = useState<TablaTorneo[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        setError(null);
        (async () => {
            try {
                const [eqs, jugadores, torneos, programados, jugados] = await Promise.all([
                    listarEquipos(),
                    listarJugadores(),
                    listarTorneos(),
                    listarPartidos({ estado: 'programado' }),
                    listarPartidos({ estado: 'finalizado' }),
                ]);

                setEquipos(eqs);
                setTotalJugadores(jugadores.length);
                setTotalFinalizados(jugados.length);
                setProximos(
                    [...programados]
                        .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora))
                        .slice(0, 3),
                );
                // Si no viene nada en el calendario, la portada muestra lo
                // último que se jugó: vale más que un espacio en blanco.
                setUltimos(
                    [...jugados]
                        .sort((a, b) => b.fechaHora.localeCompare(a.fechaHora))
                        .slice(0, 3),
                );

                // Puede haber varios torneos corriendo a la vez (categorías,
                // divisiones). Se muestran los que ya tengan resultados: una
                // tabla en ceros no le dice nada a nadie.
                const hoy = new Date().toISOString().slice(0, 10);
                const corriendo = torneos.filter((t) => estaCorriendo(t, hoy));
                setEnCurso(corriendo.length);

                const candidatos = corriendo.length ? corriendo : torneos;
                const conTabla = await Promise.all(
                    candidatos.map(async (torneo) => ({
                        torneo,
                        filas: await clasificacionDeTorneo(torneo.id),
                    })),
                );
                setTablas(conTabla.filter((t) => t.filas.length > 0));
            } catch (e) {
                setError((e as Error).message);
            } finally {
                setCargando(false);
            }
        })();
    }, []);

    return {
        equipos,
        totalJugadores,
        proximos,
        ultimos,
        totalFinalizados,
        enCurso,
        tablas,
        cargando,
        error,
    };
}
