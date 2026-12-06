import { useState, useEffect } from 'react';
import {
    resumenDeEquipo,
    rotacionesDeEquipo,
    tablaDeJugadores,
    type TotalesEquipo,
    type TotalesRotacion,
    type TotalesJugador,
} from '../../api/metricas';

// El rendimiento del equipo en un torneo: el resumen, el perfil de
// rotaciones y sus máximas anotadoras. Las tres consultas van juntas
// porque las tres pintan la misma pestaña.
export function useRendimiento(equipoId: string, torneoId: string) {
    const [resumen, setResumen] = useState<TotalesEquipo | null>(null);
    const [rotaciones, setRotaciones] = useState<TotalesRotacion[]>([]);
    const [anotadoras, setAnotadoras] = useState<TotalesJugador[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        setError(null);
        (async () => {
            try {
                const [r, rot, jugadoras] = await Promise.all([
                    resumenDeEquipo(equipoId, torneoId),
                    rotacionesDeEquipo(equipoId, torneoId),
                    tablaDeJugadores(torneoId),
                ]);
                setResumen(r);
                setRotaciones(rot);
                setAnotadoras(jugadoras.filter((j) => j.equipoId === equipoId));
            } catch (e) {
                setError((e as Error).message);
            } finally {
                setCargando(false);
            }
        })();
    }, [equipoId, torneoId]);

    return { resumen, rotaciones, anotadoras, cargando, error };
}
