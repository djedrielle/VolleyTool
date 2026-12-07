import { useParams, Link } from 'react-router';
import type { CSSProperties } from 'react';
import { useJugadorDetalle } from './useJugadorDetalle';
import { useEquipos } from '../equipos/useEquipos';
import { useRutas, useTorneoId } from '../torneos/rutas';
import { Radar } from '../../components/Radar';
import {
    perfilRadar,
    hayDatos,
    edad,
    pct,
    recepcionPerfecta,
    plural,
} from '../metricas/calculos';

export function PaginaJugador() {
    const { jugadorId } = useParams();
    const torneoId = useTorneoId();
    const r = useRutas();
    const { jugador, inscripciones, totales, cargando, error } = useJugadorDetalle(
        jugadorId!,
        torneoId,
    );
    const { equipos } = useEquipos();

    if (cargando) return <section className="panel"><p>Cargando jugadora...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;
    if (!jugador) return <section className="panel"><p>No se encontró la jugadora.</p></section>;

    // Dentro de un torneo manda la inscripción de ese torneo; si no
    // está inscrita acá, se cae a la más reciente que tenga.
    const actual =
        inscripciones.find((i) => i.torneoId === torneoId) ??
        [...inscripciones].sort((a, b) => (b.desde ?? '').localeCompare(a.desde ?? ''))[0];
    const equipo = equipos.find((e) => e.id === actual?.equipoId);
    const color = equipo?.color ?? '#3b82f6';
    const nombre = `${jugador.nombre} ${jugador.apellido1}${jugador.apellido2 ? ` ${jugador.apellido2}` : ''}`;

    const meta = [
        actual ? `#${actual.numero}` : null,
        actual?.posicion,
        equipo?.categoria,
        jugador.nacionalidad,
    ]
        .filter(Boolean)
        .join(' · ');

    return (
        <>
            <section className="cab-equipo" style={{ '--c': color } as CSSProperties}>
                <div className="ce-principal">
                    <div>
                        <div className="migas">
                            <Link to={r.equipos}>Equipos</Link>
                            {equipo && (
                                <>
                                    {' / '}
                                    <Link to={r.equipo(equipo.id)}>{equipo.nombre}</Link>
                                </>
                            )}
                        </div>
                        <h1>
                            {nombre}
                            {actual?.esCapitan && <span className="badge badge-cap">Capitana</span>}
                        </h1>
                        {meta && <div className="ce-meta">{meta}</div>}
                    </div>
                </div>
            </section>

            <div className="grid-2">
                <section className="panel">
                    <h2>Ficha personal</h2>
                    <dl className="ficha">
                        <div>
                            <dt>Nacimiento</dt>
                            <dd>
                                {jugador.fechaNacimiento} ({edad(jugador.fechaNacimiento)} años)
                            </dd>
                        </div>
                        <div>
                            <dt>Nacionalidad</dt>
                            <dd>{jugador.nacionalidad}</dd>
                        </div>
                        <div>
                            <dt>Altura</dt>
                            <dd>{jugador.alturaCm ? `${jugador.alturaCm} cm` : '—'}</dd>
                        </div>
                        <div>
                            <dt>Equipos</dt>
                            <dd>
                                {inscripciones.length
                                    ? plural(inscripciones.length, 'inscripción', 'inscripciones')
                                    : 'Sin inscripciones'}
                            </dd>
                        </div>
                    </dl>
                </section>

                <section className="panel panel-centro">
                    <h2>Perfil de habilidades</h2>
                    {totales && hayDatos(totales) ? (
                        <>
                            <Radar ejes={perfilRadar(totales)} color={color} />
                            <p className="nota">
                                Cada eje es su tasa de acierto en esa destreza. Las escalas no son
                                comparables entre sí: lo que se lee acá es la FORMA del perfil, en
                                qué se apoya la jugadora.
                            </p>
                        </>
                    ) : (
                        <p className="vacio">Se generará con sus primeras estadísticas.</p>
                    )}
                </section>
            </div>

            <section className="panel">
                <h2>Estadísticas del torneo</h2>
                {!totales ? (
                    <p className="vacio">
                        Esta jugadora todavía no tiene estadísticas en este torneo. Se irán
                        acumulando con cada partido capturado.
                    </p>
                ) : (
                    <>
                        <div className="grid-kpis">
                            <div className="kpi-caja">
                                <b>{totales.puntos}</b>
                                <span>puntos en {plural(totales.partidos, 'partido', 'partidos')}</span>
                            </div>
                            <div className="kpi-caja">
                                <b>{pct(totales.ataquesPuntoDirecto, totales.ataquesTotales)}%</b>
                                <span>
                                    ataques en punto ({totales.ataquesPuntoDirecto}/
                                    {totales.ataquesTotales})
                                </span>
                            </div>
                            <div className="kpi-caja">
                                <b>{totales.aces}</b>
                                <span>aces en {plural(totales.saquesTotales, 'saque', 'saques')}</span>
                            </div>
                            <div className="kpi-caja">
                                <b>{totales.bloqueosPuntoDirecto}</b>
                                <span>puntos de bloqueo</span>
                            </div>
                            <div className="kpi-caja">
                                <b>
                                    {totales.recepcionesTotales ? `${recepcionPerfecta(totales)}%` : '—'}
                                </b>
                                <span>recepción perfecta</span>
                            </div>
                            <div className="kpi-caja">
                                <b>{totales.defensasExitosas}</b>
                                <span>defensas exitosas</span>
                            </div>
                        </div>
                        <p className="nota">
                            Acumulado de {plural(totales.setsJugados, 'set capturado', 'sets capturados')}.
                        </p>
                    </>
                )}
            </section>
        </>
    );
}
