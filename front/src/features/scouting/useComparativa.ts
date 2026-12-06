import { useState, useEffect } from 'react';
import {
    resumenDeEquipo,
    rotacionesDeEquipo,
    type TotalesEquipo,
    type TotalesRotacion,
} from '../../api/metricas';

export type LadoComparativa = {
    resumen: TotalesEquipo | null;
    rotaciones: TotalesRotacion[];
};

// Los dos equipos de un cara a cara, en el mismo torneo. Si alguno no
// jugó en ese torneo su resumen viene en null, y la pantalla lo dice en
// vez de inventar ceros.
export function useComparativa(equipoA: string, equipoB: string, torneoId: string) {
    const [a, setA] = useState<LadoComparativa | null>(null);
    const [b, setB] = useState<LadoComparativa | null>(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!equipoA || !equipoB || !torneoId) {
            setA(null);
            setB(null);
            return;
        }
        setCargando(true);
        setError(null);
        (async () => {
            try {
                const [ra, rotA, rb, rotB] = await Promise.all([
                    resumenDeEquipo(equipoA, torneoId),
                    rotacionesDeEquipo(equipoA, torneoId),
                    resumenDeEquipo(equipoB, torneoId),
                    rotacionesDeEquipo(equipoB, torneoId),
                ]);
                setA({ resumen: ra, rotaciones: rotA });
                setB({ resumen: rb, rotaciones: rotB });
            } catch (e) {
                setError((e as Error).message);
            } finally {
                setCargando(false);
            }
        })();
    }, [equipoA, equipoB, torneoId]);

    return { a, b, cargando, error };
}
