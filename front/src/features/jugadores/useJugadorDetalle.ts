import { useState, useEffect } from 'react';
import { obtenerJugador, type Jugador } from '../../api/jugadores';
import { listarPlantillas, type Plantilla } from '../../api/plantillas';
import { totalesDeJugador, type TotalesJugador } from '../../api/metricas';

// La ficha completa: la persona, sus inscripciones (de donde salen el
// número, la posición y el equipo) y lo que lleva acumulado. Sin
// torneoId los totales son de toda su carrera registrada.
export function useJugadorDetalle(jugadorId: string) {
    const [jugador, setJugador] = useState<Jugador | null>(null);
    const [inscripciones, setInscripciones] = useState<Plantilla[]>([]);
    const [totales, setTotales] = useState<TotalesJugador | null>(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        setError(null);
        (async () => {
            try {
                const [ficha, plantillas, acumulado] = await Promise.all([
                    obtenerJugador(jugadorId),
                    listarPlantillas({ jugadorId }),
                    totalesDeJugador(jugadorId),
                ]);
                setJugador(ficha);
                setInscripciones(plantillas);
                setTotales(acumulado);
            } catch (e) {
                setError((e as Error).message);
            } finally {
                setCargando(false);
            }
        })();
    }, [jugadorId]);

    return { jugador, inscripciones, totales, cargando, error };
}
