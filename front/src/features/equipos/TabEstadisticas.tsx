import { Link } from 'react-router';
import { useRendimiento } from './useRendimiento';
import { useJugadores } from '../jugadores/useJugadores';
import { useRutas } from '../torneos/rutas';
import { BarrasRotacion } from '../../components/BarrasRotacion';
import {
    pct,
    eficienciaAtaque,
    saquesExitosos,
    recepcionPerfecta,
    plural,
} from '../metricas/calculos';

export function TabEstadisticas({
    equipoId,
    torneoId,
    color,
}: {
    equipoId: string;
    torneoId: string;
    color: string;
}) {
    const { resumen, rotaciones, anotadoras, cargando, error } = useRendimiento(equipoId, torneoId);
    const { jugadores } = useJugadores();
    const r = useRutas();

    if (cargando) return <section className="panel"><p>Cargando el rendimiento...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;

    if (!resumen) {
        return (
            <section className="panel">
                <h2>Rendimiento en el torneo</h2>
                <p className="vacio">
                    Este equipo todavía no tiene partidos capturados en este torneo.
                </p>
            </section>
        );
    }

    const nombreDe = (id: string) => {
        const j = jugadores.find((x) => x.id === id);
        return j ? `${j.nombre} ${j.apellido1}` : id;
    };

    return (
        <>
            <section className="panel">
                <h2>Rendimiento en el torneo</h2>
                <div className="grid-kpis">
                    <div className="kpi-caja">
                        <b>{pct(resumen.ataquesPuntoDirecto, resumen.ataquesTotales)}%</b>
                        <span>
                            ataques en punto ({resumen.ataquesPuntoDirecto}/{resumen.ataquesTotales})
                        </span>
                    </div>
                    <div className="kpi-caja">
                        <b>{eficienciaAtaque(resumen)}%</b>
                        <span>eficiencia de ataque</span>
                    </div>
                    <div className="kpi-caja">
                        <b>{pct(resumen.aces, resumen.saquesTotales)}%</b>
                        <span>aces por saque ({resumen.aces} aces)</span>
                    </div>
                    <div className="kpi-caja">
                        <b>{saquesExitosos(resumen)}%</b>
                        <span>saques exitosos</span>
                    </div>
                    <div className="kpi-caja">
                        <b>{resumen.bloqueosPuntoDirecto}</b>
                        <span>puntos de bloqueo</span>
                    </div>
                    <div className="kpi-caja">
                        <b>{resumen.recepcionesTotales ? `${recepcionPerfecta(resumen)}%` : '—'}</b>
                        <span>recepción perfecta</span>
                    </div>
                </div>
            </section>

            <div className="grid-2">
                <section className="panel">
                    <h2>Efectividad de ataque por rotación</h2>
                    <p className="nota">
                        Acumulado de {plural(resumen.partidos, 'partido', 'partidos')} del torneo. Sirve para
                        detectar rotaciones fuertes y débiles.
                    </p>
                    <BarrasRotacion filas={rotaciones} color={color} />
                </section>

                <section className="panel">
                    <h2>Máximas anotadoras</h2>
                    {anotadoras.filter((j) => j.puntos > 0).length === 0 ? (
                        <p className="vacio">Todavía no hay puntos registrados.</p>
                    ) : (
                        anotadoras
                            .filter((j) => j.puntos > 0)
                            .slice(0, 5)
                            .map((j, i) => (
                                <Link
                                    key={j.jugadorId}
                                    className="fila-top"
                                    to={r.jugador(j.jugadorId)}
                                >
                                    <span className="ft-pos">{i + 1}</span>
                                    <span className="ft-nombre">
                                        {nombreDe(j.jugadorId)}
                                        <small>{plural(j.partidos, 'partido', 'partidos')}</small>
                                    </span>
                                    <span className="ft-valor">
                                        <b>{j.puntos}</b>
                                        <small>puntos</small>
                                    </span>
                                </Link>
                            ))
                    )}
                </section>
            </div>
        </>
    );
}
