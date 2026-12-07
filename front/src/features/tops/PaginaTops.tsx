import { useParams, NavLink } from 'react-router';
import { useTops } from './useTops';
import { RANKINGS, ordenar } from './rankings';
import { TablaRanking } from '../../components/TablaRanking';
import { useRutas, useTorneoId } from '../torneos/rutas';
import { plural } from '../metricas/calculos';

// Los tops del torneo. Una subpestaña por destreza, más las dos medidas
// de valor global: el balance de puntos (máximo anotador) y el índice de
// contribución por set (MVP).
export function PaginaTops() {
    const { categoria } = useParams();
    const torneoId = useTorneoId();
    const r = useRutas();
    const { totales, nombreJugador, equipoDe, cargando, error } = useTops(torneoId);

    const ranking = RANKINGS.find((x) => x.id === categoria) ?? RANKINGS[0]!;

    if (cargando) return <section className="panel"><p>Cargando los rankings...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;

    const { filas, minimo } = ordenar(ranking, totales);
    const nombreEquipo = (id: string) => equipoDe(id)?.corto ?? equipoDe(id)?.nombre ?? id;

    return (
        <>
            <nav className="tabs tabs-internas">
                {RANKINGS.map((x) => (
                    <NavLink
                        key={x.id}
                        to={r.top(x.id)}
                        className={`tab ${x.id === ranking.id ? 'activo' : ''}`}
                    >
                        {x.nombre}
                    </NavLink>
                ))}
            </nav>

            <section className="panel">
                <h2>{ranking.nombre}</h2>
                <p className="nota">{ranking.descripcion}</p>

                {totales.length === 0 ? (
                    <p className="vacio">
                        Este torneo todavía no tiene partidos capturados, así que no hay nada que
                        rankear.
                    </p>
                ) : filas.length === 0 ? (
                    <p className="vacio">
                        Ninguna jugadora llega al mínimo de{' '}
                        {plural(minimo, ranking.unidad.uno, ranking.unidad.varios)}.
                    </p>
                ) : (
                    <>
                        <TablaRanking
                            ranking={ranking}
                            filas={filas}
                            nombreJugador={nombreJugador}
                            nombreEquipo={nombreEquipo}
                        />
                        <p className="nota">
                            Solo entran las jugadoras con al menos{' '}
                            {plural(minimo, ranking.unidad.uno, ranking.unidad.varios)}, un
                            cuarto de lo que lleva la puntera. Sin ese piso, una jugadora con
                            un solo intento acertado encabezaría la tabla.
                        </p>
                    </>
                )}
            </section>
        </>
    );
}
