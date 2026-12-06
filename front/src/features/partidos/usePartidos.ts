import { useState, useEffect } from 'react';
import {
    listarPartidos,
    obtenerPartido,
    type Partido,
    type FiltrosPartido,
} from '../../api/partidos';

// El calendario, acotable. Los filtros se desarman en primitivas para
// las dependencias del efecto: si se pasara el objeto entero, se
// volvería a pedir en cada render.
export function usePartidos(filtros: FiltrosPartido = {}) {
    const { torneoId, equipoId, estado } = filtros;
    const [partidos, setPartidos] = useState<Partido[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        listarPartidos({ torneoId, equipoId, estado })
            .then(setPartidos)
            .catch((e) => setError(e.message))
            .finally(() => setCargando(false));
    }, [torneoId, equipoId, estado]);

    return { partidos, cargando, error };
}

export function usePartido(id: string) {
    const [partido, setPartido] = useState<Partido | null>(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCargando(true);
        obtenerPartido(id)
            .then(setPartido)
            .catch((e) => setError(e.message))
            .finally(() => setCargando(false));
    }, [id]);

    return { partido, cargando, error };
}
