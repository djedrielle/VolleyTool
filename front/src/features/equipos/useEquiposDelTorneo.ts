import { useState, useEffect } from 'react';
import { listarEquipos, type Equipo } from '../../api/equipos';
import { listarPlantillas } from '../../api/plantillas';
import { clasificacionDeTorneo } from '../../api/clasificacion';

// Quiénes compiten en un torneo. Se toman de dos lados porque ninguno
// basta solo: la clasificación trae a los que tienen partidos
// programados, y las plantillas a los inscritos que todavía no juegan.
export function useEquiposDelTorneo(torneoId: string) {
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        setError(null);
        (async () => {
            try {
                const [todos, filas, plantillas] = await Promise.all([
                    listarEquipos(),
                    clasificacionDeTorneo(torneoId),
                    listarPlantillas({ torneoId }),
                ]);
                const ids = new Set([
                    ...filas.map((f) => f.equipoId),
                    ...plantillas.map((p) => p.equipoId),
                ]);
                setEquipos(
                    todos
                        .filter((e) => ids.has(e.id))
                        .sort((a, b) => a.nombre.localeCompare(b.nombre)),
                );
            } catch (e) {
                setError((e as Error).message);
            } finally {
                setCargando(false);
            }
        })();
    }, [torneoId]);

    return { equipos, cargando, error };
}
