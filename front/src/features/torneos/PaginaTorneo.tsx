import { useClasificacion } from './useClasificacion';
import { useTorneoId } from './rutas';
import { useEquipos } from '../equipos/useEquipos';
import { TablaPosiciones } from '../../components/TablaPosiciones';

// El índice del torneo: su tabla de posiciones. El encabezado y las
// pestañas los pone LayoutTorneo.
export function PaginaTorneo() {
    const torneoId = useTorneoId();
    const { filas, cargando, error } = useClasificacion(torneoId);
    const { equipos } = useEquipos();

    if (cargando) return <section className="panel"><p>Cargando la tabla...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;

    const nombreDe = (equipoId: string) => equipos.find((e) => e.id === equipoId)?.nombre ?? equipoId;

    return (
        <section className="panel">
            <h2>Posiciones</h2>
            {filas.length === 0 ? (
                <p className="vacio">Todavía no hay resultados en este torneo.</p>
            ) : (
                <TablaPosiciones filas={filas} nombreDe={nombreDe} />
            )}
        </section>
    );
}
