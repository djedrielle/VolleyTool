import { usePartidos } from '../partidos/usePartidos';
import { useSetsDeVarios } from '../partidos/useSetsDeVarios';
import { useEquipos } from './useEquipos';
import { TarjetaPartido } from '../../components/TarjetaPartido';

// Los partidos del equipo EN ESTE TORNEO.
export function TabPartidos({ equipoId, torneoId }: { equipoId: string; torneoId: string }) {
    const { partidos, cargando, error } = usePartidos({ equipoId, torneoId });
    const { equipos } = useEquipos();
    const sets = useSetsDeVarios(partidos.map((p) => p.id));

    if (cargando) return <section className="panel"><p>Cargando partidos...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;

    const nombreDe = (id: string) => equipos.find((e) => e.id === id)?.nombre ?? id;

    return (
        <section className="panel">
            <h2>Partidos</h2>
            {partidos.length === 0 ? (
                <p className="vacio">Este equipo no tiene partidos en este torneo.</p>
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
    );
}
