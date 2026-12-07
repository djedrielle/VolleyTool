import { useParams, Link } from 'react-router';
import { useEquipo } from './useEquipo';
import { useClasificacionDeEquipo } from './useClasificacionDeEquipo';
import { useTorneos } from '../torneos/useTorneos';
import { TarjetaTorneo } from '../../components/TarjetaTorneo';
import { rutasDe, useRutas } from '../torneos/rutas';

export function PaginaHistorico() {
    const { equipoId: id } = useParams();
    const r = useRutas();
    const { equipo, cargando: cargE, error: errE } = useEquipo(id!);
    const { filas, cargando: cargC, error: errC } = useClasificacionDeEquipo(id!);
    const { torneos, cargando: cargT, error: errT } = useTorneos();

    if (cargE || cargC || cargT) return <section className="panel"><p>Cargando...</p></section>;
    const error = errE || errC || errT;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;
    if (!equipo) return <section className="panel"><p>No se encontró equipo.</p></section>;

    // Los torneos en los que el equipo tiene resultados, del más reciente al más viejo.
    const idsDelEquipo = new Set(filas.map((f) => f.torneoId));
    const torneosDelEquipo = torneos
        .filter((t) => idsDelEquipo.has(t.id))
        .sort((a, b) => b.temporada - a.temporada);

    return (
        <section className="panel">
            <div className="migas">
                <Link to={r.equipo(id!)}>{equipo.nombre}</Link> / Histórico
            </div>
            <h2>Torneos de {equipo.nombre}</h2>
            <p className="nota">
                Cada torneo abre la ficha del equipo en esa temporada.
            </p>
            {torneosDelEquipo.length === 0 ? (
                <p>Este equipo todavía no ha participado en ningún torneo con resultados.</p>
            ) : (
                <div className="grid-tarjetas">
                    {torneosDelEquipo.map((torneo) => (
                        <Link key={torneo.id} to={rutasDe(torneo.id).equipo(id!)} className="tarjeta tarjeta-equipo">
                            <TarjetaTorneo nombre={torneo.nombre} temporada={torneo.temporada} categoria={torneo.categoria} />
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}
