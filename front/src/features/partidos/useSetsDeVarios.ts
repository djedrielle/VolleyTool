import { useState, useEffect } from 'react';
import { setsDePartidos, type SetPartido } from '../../api/captura';

// Los sets de una lista de partidos, agrupados por partido. Es lo que
// deja que un calendario muestre el marcador de cada tarjeta con una
// sola petición.
export function useSetsDeVarios(partidoIds: string[]) {
    // La lista llega nueva en cada render; lo que importa para volver a
    // pedir es QUÉ partidos son, no la identidad del arreglo.
    const llave = partidoIds.join(',');
    const [porPartido, setPorPartido] = useState<Record<string, SetPartido[]>>({});

    useEffect(() => {
        const ids = llave ? llave.split(',') : [];
        if (ids.length === 0) {
            setPorPartido({});
            return;
        }
        setsDePartidos(ids)
            .then((sets) => {
                const agrupados: Record<string, SetPartido[]> = {};
                for (const s of sets) (agrupados[s.partidoId] ??= []).push(s);
                setPorPartido(agrupados);
            })
            .catch(() => {
                // Sin sets la tarjeta muestra la hora; no vale romper el
                // calendario por esto.
                setPorPartido({});
            });
    }, [llave]);

    return porPartido;
}
