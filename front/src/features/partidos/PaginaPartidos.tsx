import { useState } from 'react';
import { usePartidos } from './usePartidos';
import { useSetsDeVarios } from './useSetsDeVarios';
import { useEquipos } from '../equipos/useEquipos';
import { useTorneoId } from '../torneos/rutas';
import { TarjetaPartido } from '../../components/TarjetaPartido';
import type { EstadoPartido } from '../../api/partidos';

const FILTROS: { id: EstadoPartido | 'todos'; eti: string }[] = [
    { id: 'todos', eti: 'Todos' },
    { id: 'en_vivo', eti: 'En vivo' },
    { id: 'programado', eti: 'Programados' },
    { id: 'finalizado', eti: 'Finalizados' },
];

// El calendario del torneo. El filtro por estado lo resuelve el
// backend, así que cambiar de pestaña es una consulta nueva, no un
// descarte en memoria.
export function PaginaPartidos() {
    const torneoId = useTorneoId();
    const [filtro, setFiltro] = useState<EstadoPartido | 'todos'>('todos');
    const { partidos, cargando, error } = usePartidos(
        filtro === 'todos' ? { torneoId } : { torneoId, estado: filtro },
    );
    const { equipos } = useEquipos();
    const sets = useSetsDeVarios(partidos.map((p) => p.id));

    const nombreDe = (id: string) => equipos.find((e) => e.id === id)?.nombre ?? id;

    return (
        <>
            <section className="panel">
                <nav className="tabs tabs-internas">
                    {FILTROS.map((f) => (
                        <button
                            key={f.id}
                            type="button"
                            className={`tab ${filtro === f.id ? 'activo' : ''}`}
                            onClick={() => setFiltro(f.id)}
                        >
                            {f.eti}
                        </button>
                    ))}
                </nav>
            </section>

            {cargando && <p>Cargando partidos...</p>}
            {error && <p>Error: {error}</p>}

            {!cargando && !error && (
                <section className="panel">
                    {partidos.length === 0 ? (
                        <p className="vacio">No hay partidos en esta categoría.</p>
                    ) : (
                        <div className="lista-partidos">
                            {partidos.map((p) => (
                                <TarjetaPartido
                                    key={p.id}
                                    partido={p}
                                    nombreDe={nombreDe}
                                    sets={sets[p.id] ?? []}
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}
        </>
    );
}
