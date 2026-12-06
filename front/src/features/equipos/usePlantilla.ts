import { useState, useEffect } from 'react';
import { listarPlantillas } from '../../api/plantillas';
import { listarJugadores, type Jugador } from '../../api/jugadores';
import type { Posicion } from '../../api/plantillas';

// El jugador tal como lo necesita la planilla: quién es, con qué número
// juega y en qué posición está inscrito.
export type JugadorPlantilla = {
    jugadorId: string;
    nombre: string;
    numero: number;
    posicion: Posicion;
    esCapitan: boolean;
    // La ficha personal completa, para las pantallas que muestran más
    // que el nombre (altura, edad). Puede faltar si la inscripción
    // apunta a un jugador que ya no está.
    ficha: Jugador | undefined;
};

// La plantilla de un equipo en un torneo. Las inscripciones las filtra
// el backend; las fichas (nombres) se cruzan acá por jugadorId, porque
// la persona y su inscripción son dos cosas distintas en Core.
export function usePlantilla(equipoId: string, torneoId: string) {
    const [jugadores, setJugadores] = useState<JugadorPlantilla[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        setError(null);
        (async () => {
            try {
                const [delTorneo, fichas] = await Promise.all([
                    listarPlantillas({ equipoId, torneoId }),
                    listarJugadores(),
                ]);
                // Lo normal es la inscripción en ESTE torneo; si el equipo
                // todavía no está inscrito, se cae a la que tenga.
                const inscripciones = delTorneo.length
                    ? delTorneo
                    : await listarPlantillas({ equipoId });

                setJugadores(
                    inscripciones
                        .map((p) => {
                            const ficha = fichas.find((j) => j.id === p.jugadorId);
                            return {
                                jugadorId: p.jugadorId,
                                nombre: ficha ? `${ficha.nombre} ${ficha.apellido1}` : p.jugadorId,
                                numero: p.numero,
                                posicion: p.posicion,
                                esCapitan: p.esCapitan,
                                ficha,
                            };
                        })
                        .sort((a, b) => a.numero - b.numero),
                );
            } catch (e) {
                setError((e as Error).message);
            } finally {
                setCargando(false);
            }
        })();
    }, [equipoId, torneoId]);

    return { jugadores, cargando, error };
}
