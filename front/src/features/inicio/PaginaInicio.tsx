import { Link } from 'react-router';
import { useInicio } from './useInicio';
import { useSetsDeVarios } from '../partidos/useSetsDeVarios';
import { TarjetaPartido } from '../../components/TarjetaPartido';
import { TablaPosiciones } from '../../components/TablaPosiciones';
import { useAuth } from '../auth/AuthContext';

export function PaginaInicio() {
    const { equipos, totalJugadores, proximos, ultimos, totalFinalizados, enCurso, tablas, cargando, error } =
        useInicio();
    const { usuario } = useAuth();
    // Si no hay nada programado, la sección muestra los últimos resultados.
    const destacados = proximos.length ? proximos : ultimos;
    const sets = useSetsDeVarios(destacados.map((p) => p.id));

    const nombreDe = (id: string) => equipos.find((e) => e.id === id)?.nombre ?? id;
    const puedeCapturar = usuario?.rol === 'capturador' || usuario?.rol === 'administrador';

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
                <div className="hero-acciones">
                    {puedeCapturar && (
                        <Link className="boton boton-primario" to="/captura">
                            Capturar estadísticas
                        </Link>
                    )}
                    <Link className="boton" to="/equipos">
                        Explorar equipos
                    </Link>
                    <Link className="boton" to="/partidos">
                        Ver el calendario
                    </Link>
                </div>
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
                            <b>{enCurso}</b>
                            <span>torneos en curso</span>
                        </div>
                    </div>
                )}
            </section>

            {cargando && <p>Cargando...</p>}
            {error && <p>Error: {error}</p>}

            {!cargando && !error && (
                <>
                    <section className="panel">
                        <h2>{proximos.length ? 'Próximos partidos' : 'Últimos resultados'}</h2>
                        {destacados.length === 0 ? (
                            <p className="vacio">Todavía no hay partidos registrados.</p>
                        ) : (
                            <div className="lista-partidos">
                                {destacados.map((p) => (
                                    <TarjetaPartido
                                        key={p.id}
                                        partido={p}
                                        nombreDe={nombreDe}
                                        sets={sets[p.id] ?? []}
                                    />
                                ))}
                            </div>
                        )}
                        <Link className="ver-mas" to="/partidos">
                            Ver calendario completo →
                        </Link>
                    </section>

                    {tablas.length > 0 && (
                        <div className="grid-2">
                            {tablas.map(({ torneo, filas }) => (
                                <section key={torneo.id} className="panel">
                                    <h2>Posiciones · {torneo.nombre}</h2>
                                    <TablaPosiciones filas={filas} nombreDe={nombreDe} />
                                    <Link className="ver-mas" to={`/torneos/${torneo.id}`}>
                                        Ver el torneo →
                                    </Link>
                                </section>
                            ))}
                        </div>
                    )}
                </>
            )}
        </main>
    );
}
