import { useState, useEffect, useCallback } from 'react';

// Listar + recargar, que es lo que hace toda pantalla de
// administración: se guarda algo y la lista tiene que reflejarlo.
// `cargar` debe ser una función estable (las de `api/` lo son).
export function useLista<T>(cargar: () => Promise<T[]>) {
    const [datos, setDatos] = useState<T[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const recargar = useCallback(async () => {
        setCargando(true);
        setError(null);
        try {
            setDatos(await cargar());
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setCargando(false);
        }
    }, [cargar]);

    useEffect(() => {
        void recargar();
    }, [recargar]);

    return { datos, cargando, error, recargar };
}
