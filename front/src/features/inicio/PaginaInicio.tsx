import { Link } from 'react-router';
import { useInicio } from './useInicio';
import { useSetsDeVarios } from '../partidos/useSetsDeVarios';
import { TarjetaPartido } from '../../components/TarjetaPartido';
import { rutasDe } from '../torneos/rutas';
import { plural } from '../metricas/calculos';

// La portada: la puerta de entrada a cada torneo. No hay navegación
// global — se escoge un torneo y de ahí en adelante todo pasa adentro
// de él.
export function PaginaInicio() {
    const { equipos, totalJugadores, totalFinalizados, vigentes, anteriores, ultimos, cargando, error } =
        useInicio();
    const sets = useSetsDeVarios(ultimos.map((p) => p.id));

    const nombreDe = (id: string) => equipos.find((e) => e.id === id)?.nombre ?? id;

    return (
        <main>
            <section className="hero">
                <h1>
                    El voleibol de Costa Rica,
                    <br />
                    <span className="acento">en un solo lugar</span>
                </h1>
                <p>
                    Estadísticas de partidos, fichas de jugadoras y análisis por rotación para
                    equipos, cuerpo técnico y afición.
                </p>
                {!cargando && !error && (
                    <div className="hero-kpis">
                        <div className="kpi">
                            <b>{equipos.length}</b>
                            <span>equipos registrados</span>
                        </div>
                        <div className="kpi">
                            <b>{totalJugadores}</b>
                            <span>jugadoras con ficha</span>
                        </div>
                        <div className="kpi">
                            <b>{totalFinalizados}</b>
                            <span>partidos finalizados</span>
                        </div>
                        <div className="kpi">
                            <b>{vigentes.length}</b>
                            <span>torneos en curso</span>
                        </div>
                    </div>
                )}
            </section>

            {cargando && <p>Cargando...</p>}
            {error && <p>Error: {error}</p>}

            {!cargando && !error && (
                <>
                    <h2 className="titulo-seccion">Torneos en curso</h2>
                    {vigentes.length === 0 ? (
                        <section className="panel">
                            <p className="vacio">Todavía no hay torneos registrados.</p>
                        </section>
                    ) : (
                        <div className="grid-2">
                            {vigentes.map(({ torneo, filas, partidos }) => {
                                const r = rutasDe(torneo.id);
                                return (
                                    <section key={torneo.id} className="panel panel-torneo">
                                        <div className="pt-cab">
                                            <div>
                                                <h3>{torneo.nombre}</h3>
                                                <div className="te-meta">
                                                    Temporada {torneo.temporada} · {torneo.categoria}
                                                </div>
                                            </div>
                                            <Link className="boton boton-primario" to={r.posiciones}>
                                                Entrar
                                            </Link>
                                        </div>

                                        <div className="pt-kpis">
                                            <div className="kpi">
                                                <b>{filas.length}</b>
                                                <span>equipos</span>
                                            </div>
                                            <div className="kpi">
                                                <b>{partidos}</b>
                                                <span>partidos</span>
                                            </div>
                                        </div>

                                        {filas.length > 0 && (
                                            <ol className="pt-podio">
                                                {filas.slice(0, 3).map((f, i) => (
                                                    <li key={f.equipoId}>
                                                        <span className="ft-pos">{i + 1}</span>
                                                        <Link
                                                            className="link-equipo"
                                                            to={r.equipo(f.equipoId)}
                                                        >
                                                            {nombreDe(f.equipoId)}
                                                        </Link>
                                                        <b>{f.puntos}</b>
                                                    </li>
                                                ))}
                                            </ol>
                                        )}
                                    </section>
                                );
                            })}
                        </div>
                    )}

                    {ultimos.length > 0 && (
                        <section className="panel">
                            <h2>Últimos resultados</h2>
                            <div className="lista-partidos">
                                {ultimos.map((p) => (
                                    <TarjetaPartido
                                        key={p.id}
                                        partido={p}
                                        nombreDe={nombreDe}
                                        sets={sets[p.id] ?? []}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {anteriores.length > 0 && (
                        <section className="panel">
                            <h2>Torneos anteriores</h2>
                            <div className="lista-torneos">
                                {anteriores.map((t) => (
                                    <Link key={t.id} className="fila-top" to={rutasDe(t.id).posiciones}>
                                        <span className="ft-nombre">
                                            {t.nombre}
                                            <small>
                                                Temporada {t.temporada} · {t.categoria}
                                            </small>
                                        </span>
                                        <span className="ft-valor">→</span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    <p className="nota">
                        {plural(vigentes.length + anteriores.length, 'torneo', 'torneos')} en la
                        plataforma.
                    </p>
                </>
            )}
        </main>
    );
}
