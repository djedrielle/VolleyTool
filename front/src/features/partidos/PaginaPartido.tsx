import { useParams, Link } from 'react-router';
import { useRutas } from '../torneos/rutas';
import { usePartidoDetalle } from './usePartidoDetalle';
import { useEquipos } from '../equipos/useEquipos';
import { useJugadores } from '../jugadores/useJugadores';
import { FilaComparada } from '../../components/FilaComparada';
import { BarrasRotacion } from '../../components/BarrasRotacion';
import { setsGanados, fFecha, fHora } from '../../lib/formato';
import {
    eficienciaAtaque,
    recepcionPerfecta,
    saquesExitosos,
    pct,
} from '../metricas/calculos';
import type { TotalesRotacion, MetricasRotacion } from '../../api/metricas';

// Las métricas por rotación del partido vienen por partido; el
// componente de barras habla de totales, así que se adaptan.
function comoTotales(filas: MetricasRotacion[], equipoId: string): TotalesRotacion[] {
    return filas
        .filter((f) => f.equipoId === equipoId)
        .map((f) => ({ ...f, partidos: 1 }));
}

export function PaginaPartido() {
    const { partidoId } = useParams();
    const r = useRutas();
    const { partido, sets, equipos, jugadores, rotaciones, cargando, error } =
        usePartidoDetalle(partidoId!);
    const { equipos: fichas } = useEquipos();
    const { jugadores: personas } = useJugadores();

    if (cargando) return <section className="panel"><p>Cargando partido...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;
    if (!partido) return <section className="panel"><p>No se encontró el partido.</p></section>;

    const local = fichas.find((e) => e.id === partido.equipoLocalId);
    const visita = fichas.find((e) => e.id === partido.equipoVisitaId);
    const nombreDe = (eid: string) => fichas.find((e) => e.id === eid)?.nombre ?? eid;
    const colorDe = (eid: string) => fichas.find((e) => e.id === eid)?.color ?? '#3b82f6';
    const nombreJugador = (jid: string) => {
        const p = personas.find((j) => j.id === jid);
        return p ? `${p.nombre} ${p.apellido1}` : jid;
    };

    const cerrados = sets.filter((s) => s.cerrado);
    const [sl, sv] = setsGanados(sets);
    const mLocal = equipos.find((m) => m.equipoId === partido.equipoLocalId);
    const mVisita = equipos.find((m) => m.equipoId === partido.equipoVisitaId);
    const hayMetricas = equipos.length > 0;

    return (
        <>
            <section className="panel partido-cab">
                <div className="migas">
                    <Link to={r.partidos}>Partidos</Link> / {fFecha(partido.fechaHora)}
                </div>
                <div className="pc-meta">
                    {fFecha(partido.fechaHora)} · {fHora(partido.fechaHora)}
                    {partido.jornada ? ` · Jornada ${partido.jornada}` : ''}
                    {partido.sede ? ` · ${partido.sede}` : ''}
                </div>
                <div className="pv-cuerpo">
                    <div className="pv-equipo">
                        <Link to={r.equipo(partido.equipoLocalId)}>
                            <b>{nombreDe(partido.equipoLocalId)}</b>
                        </Link>
                    </div>
                    <div className="pv-marcador">
                        {cerrados.length > 0 ? (
                            <>
                                <div className="pv-sets">
                                    {sl} – {sv}
                                </div>
                                <div className="chips-sets">
                                    {cerrados.map((s) => (
                                        <span key={s.id} className="chip-set" title={`Set ${s.numero}`}>
                                            {s.puntosCasa}-{s.puntosVisita}
                                        </span>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="pv-sets pv-hora">{fHora(partido.fechaHora)}</div>
                                <div className="pv-puntos">{fFecha(partido.fechaHora)}</div>
                            </>
                        )}
                    </div>
                    <div className="pv-equipo">
                        <Link to={r.equipo(partido.equipoVisitaId)}>
                            <b>{nombreDe(partido.equipoVisitaId)}</b>
                        </Link>
                    </div>
                </div>
            </section>

            {!hayMetricas && (
                <section className="panel">
                    <h2>Todavía sin estadísticas</h2>
                    <p>
                        Este partido no tiene acciones capturadas. Las métricas aparecen acá en
                        cuanto se cierre el primer set.
                    </p>
                    <div className="hero-acciones">
                        <Link className="boton boton-primario" to={r.capturaPartido(partido.id)}>
                            Capturar este partido
                        </Link>
                    </div>
                </section>
            )}

            {mLocal && mVisita && (
                <>
                    <section className="panel">
                        <h2>Comparativa del partido</h2>
                        <div className="cmp-cab">
                            <span>{local?.corto ?? nombreDe(partido.equipoLocalId)}</span>
                            <span>{visita?.corto ?? nombreDe(partido.equipoVisitaId)}</span>
                        </div>
                        <FilaComparada
                            etiqueta="Ataques en punto"
                            a={mLocal.ataquesPuntoDirecto}
                            b={mVisita.ataquesPuntoDirecto}
                            colorA={colorDe(partido.equipoLocalId)}
                            colorB={colorDe(partido.equipoVisitaId)}
                        />
                        <FilaComparada
                            etiqueta="Eficiencia de ataque"
                            a={eficienciaAtaque(mLocal)}
                            b={eficienciaAtaque(mVisita)}
                            colorA={colorDe(partido.equipoLocalId)}
                            colorB={colorDe(partido.equipoVisitaId)}
                            esPct
                        />
                        <FilaComparada
                            etiqueta="Aces"
                            a={mLocal.aces}
                            b={mVisita.aces}
                            colorA={colorDe(partido.equipoLocalId)}
                            colorB={colorDe(partido.equipoVisitaId)}
                        />
                        <FilaComparada
                            etiqueta="Saques exitosos"
                            a={saquesExitosos(mLocal)}
                            b={saquesExitosos(mVisita)}
                            colorA={colorDe(partido.equipoLocalId)}
                            colorB={colorDe(partido.equipoVisitaId)}
                            esPct
                        />
                        <FilaComparada
                            etiqueta="Puntos de bloqueo"
                            a={mLocal.bloqueosPuntoDirecto}
                            b={mVisita.bloqueosPuntoDirecto}
                            colorA={colorDe(partido.equipoLocalId)}
                            colorB={colorDe(partido.equipoVisitaId)}
                        />
                        <FilaComparada
                            etiqueta="Recepción perfecta"
                            a={recepcionPerfecta(mLocal)}
                            b={recepcionPerfecta(mVisita)}
                            colorA={colorDe(partido.equipoLocalId)}
                            colorB={colorDe(partido.equipoVisitaId)}
                            esPct
                        />
                    </section>

                    <div className="grid-2">
                        {[partido.equipoLocalId, partido.equipoVisitaId].map((eid) => (
                            <section key={eid} className="panel">
                                <h2>{nombreDe(eid)} · Ataque por rotación</h2>
                                <BarrasRotacion
                                    filas={comoTotales(rotaciones, eid)}
                                    color={colorDe(eid)}
                                />
                            </section>
                        ))}
                    </div>
                </>
            )}

            {/* Captura de un solo equipo: solo hay métricas de un lado. */}
            {hayMetricas && !(mLocal && mVisita) && equipos[0] && (
                <section className="panel">
                    <h2>Estadísticas capturadas · {nombreDe(equipos[0].equipoId)}</h2>
                    <div className="grid-kpis">
                        <div className="kpi-caja">
                            <b>{pct(equipos[0].ataquesPuntoDirecto, equipos[0].ataquesTotales)}%</b>
                            <span>
                                ataques en punto ({equipos[0].ataquesPuntoDirecto}/
                                {equipos[0].ataquesTotales})
                            </span>
                        </div>
                        <div className="kpi-caja">
                            <b>{eficienciaAtaque(equipos[0])}%</b>
                            <span>eficiencia de ataque</span>
                        </div>
                        <div className="kpi-caja">
                            <b>{equipos[0].aces}</b>
                            <span>aces en {equipos[0].saquesTotales} saques</span>
                        </div>
                        <div className="kpi-caja">
                            <b>{equipos[0].bloqueosPuntoDirecto}</b>
                            <span>puntos de bloqueo</span>
                        </div>
                        <div className="kpi-caja">
                            <b>{recepcionPerfecta(equipos[0])}%</b>
                            <span>recepción perfecta</span>
                        </div>
                    </div>
                    <h2 style={{ marginTop: 18 }}>Ataque por rotación</h2>
                    <BarrasRotacion
                        filas={comoTotales(rotaciones, equipos[0].equipoId)}
                        color={colorDe(equipos[0].equipoId)}
                    />
                    <p className="nota">
                        En esta captura solo se registraron las acciones de{' '}
                        {nombreDe(equipos[0].equipoId)}.
                    </p>
                </section>
            )}

            {jugadores.length > 0 && (
                <section className="panel">
                    <h2>Rendimiento por jugadora</h2>
                    <div className="tabla-envoltura">
                        <table className="tabla">
                            <thead>
                                <tr>
                                    <th className="izq">Jugadora</th>
                                    <th className="izq">Equipo</th>
                                    <th>Sets</th>
                                    <th>Puntos</th>
                                    <th>Ataque</th>
                                    <th>Aces</th>
                                    <th>Bloqueos</th>
                                    <th>Recep. perf.</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[...jugadores]
                                    .sort(
                                        (a, b) =>
                                            b.ataquesPuntoDirecto +
                                            b.aces +
                                            b.bloqueosPuntoDirecto -
                                            (a.ataquesPuntoDirecto + a.aces + a.bloqueosPuntoDirecto),
                                    )
                                    .map((m) => (
                                        <tr key={m.jugadorId}>
                                            <td className="izq">
                                                <Link
                                                    className="link-equipo"
                                                    to={r.jugador(m.jugadorId)}
                                                >
                                                    {nombreJugador(m.jugadorId)}
                                                </Link>
                                            </td>
                                            <td className="izq">
                                                <Link
                                                    className="link-equipo"
                                                    to={r.equipo(m.equipoId)}
                                                >
                                                    {fichas.find((e) => e.id === m.equipoId)?.corto ??
                                                        nombreDe(m.equipoId)}
                                                </Link>
                                            </td>
                                            <td>{m.setsJugados}</td>
                                            <td>
                                                <b>
                                                    {m.ataquesPuntoDirecto +
                                                        m.aces +
                                                        m.bloqueosPuntoDirecto}
                                                </b>
                                            </td>
                                            <td>
                                                {m.ataquesPuntoDirecto}/{m.ataquesTotales}
                                            </td>
                                            <td>{m.aces}</td>
                                            <td>{m.bloqueosPuntoDirecto}</td>
                                            <td>
                                                {m.recepcionesTotales
                                                    ? `${recepcionPerfecta(m)}%`
                                                    : '—'}
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </>
    );
}
