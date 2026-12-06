import { useState, useEffect } from 'react';
import { listarJugadores, type Jugador } from '../../api/jugadores';

// Las fichas de todas las personas. Sirve de diccionario para resolver
// nombres donde las métricas solo traen el id.
export function useJugadores() {
    const [jugadores, setJugadores] = useState<Jugador[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        listarJugadores()
            .then(setJugadores)
            .catch((e) => setError(e.message))
            .finally(() => setCargando(false));
    }, []);

    return { jugadores, cargando, error };
}
