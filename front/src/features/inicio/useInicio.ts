import { useState, useEffect } from 'react';
import { listarEquipos, type Equipo } from '../../api/equipos';
import { listarJugadores } from '../../api/jugadores';
import { listarTorneos, type Torneo } from '../../api/torneos';
import { listarPartidos, type Partido } from '../../api/partidos';
import { clasificacionDeTorneo, type FilaClasificacion } from '../../api/clasificacion';

export type PanelTorneo = {
    torneo: Torneo;
    filas: FilaClasificacion[];
    partidos: number;
};

function estaCorriendo(t: Torneo, hoy: string): boolean {
    return t.fechaInicio !== null && t.fechaFin !== null && t.fechaInicio <= hoy && hoy <= t.fechaFin;
}

// La portada es el selector de torneos: de acá se entra a todo lo
// demás. Se pide en paralelo porque es la primera pantalla que se ve.
export function useInicio() {
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [totalJugadores, setTotalJugadores] = useState(0);
    const [totalFinalizados, setTotalFinalizados] = useState(0);
    const [vigentes, setVigentes] = useState<PanelTorneo[]>([]);
    const [anteriores, setAnteriores] = useState<Torneo[]>([]);
    const [ultimos, setUltimos] = useState<Partido[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        setError(null);
        (async () => {
            try {
                const [eqs, jugadores, torneos, jugados] = await Promise.all([
                    listarEquipos(),
                    listarJugadores(),
                    listarTorneos(),
                    listarPartidos({ estado: 'finalizado' }),
                ]);

                setEquipos(eqs);
                setTotalJugadores(jugadores.length);
                setTotalFinalizados(jugados.length);
                setUltimos(
                    [...jugados]
                        .sort((a, b) => b.fechaHora.localeCompare(a.fechaHora))
                        .slice(0, 3),
                );

                const hoy = new Date().toISOString().slice(0, 10);
                const corriendo = torneos.filter((t) => estaCorriendo(t, hoy));
                // Si no hay ninguno corriendo, el más reciente hace de
                // portada: la plataforma nunca se ve vacía entre torneos.
                const aMostrar = corriendo.length
                    ? corriendo
                    : [...torneos].sort((a, b) => b.temporada - a.temporada).slice(0, 1);

                setVigentes(
                    await Promise.all(
                        aMostrar.map(async (torneo) => ({
                            torneo,
                            filas: await clasificacionDeTorneo(torneo.id),
                            partidos: (await listarPartidos({ torneoId: torneo.id })).length,
                        })),
                    ),
                );
                setAnteriores(
                    torneos
                        .filter((t) => !aMostrar.some((v) => v.id === t.id))
                        .sort((a, b) => b.temporada - a.temporada),
                );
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
        totalFinalizados,
        vigentes,
        anteriores,
        ultimos,
        cargando,
        error,
    };
}
