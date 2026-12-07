import { useState, useEffect } from 'react';
import { tablaDeJugadores, type TotalesJugador } from '../../api/metricas';
import { listarJugadores, type Jugador } from '../../api/jugadores';
import { listarEquipos, type Equipo } from '../../api/equipos';

// Los ocho rankings salen de la MISMA consulta: los totales de cada
// jugadora en el torneo. Ordenarlos es trabajo de la pantalla, no del
// servidor, así cambiar de subpestaña no cuesta una petición.
export function useTops(torneoId: string) {
    const [totales, setTotales] = useState<TotalesJugador[]>([]);
    const [jugadores, setJugadores] = useState<Jugador[]>([]);
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        setError(null);
        (async () => {
            try {
                const [t, j, e] = await Promise.all([
                    tablaDeJugadores(torneoId),
                    listarJugadores(),
                    listarEquipos(),
                ]);
                setTotales(t);
                setJugadores(j);
                setEquipos(e);
            } catch (err) {
                setError((err as Error).message);
            } finally {
                setCargando(false);
            }
        })();
    }, [torneoId]);

    const nombreJugador = (id: string) => {
        const j = jugadores.find((x) => x.id === id);
        return j ? `${j.nombre} ${j.apellido1}` : id;
    };
    const equipoDe = (id: string) => equipos.find((e) => e.id === id);

    return { totales, nombreJugador, equipoDe, cargando, error };
}
