import { useParams, Link, NavLink } from 'react-router';
import type { CSSProperties } from 'react';
import { useEquipo } from './useEquipo';
import { useClasificacion } from '../torneos/useClasificacion';
import { useRutas, useTorneoId } from '../torneos/rutas';
import { TabPlantilla } from './TabPlantilla';
import { TabEstadisticas } from './TabEstadisticas';
import { TabPartidos } from './TabPartidos';

const TABS = [
    ['plantilla', 'Plantilla'],
    ['estadisticas', 'Estadísticas'],
    ['partidos', 'Partidos'],
] as const;

type Tab = (typeof TABS)[number][0];

export function PaginaEquipo() {
    const { equipoId, tab } = useParams();
    const torneoId = useTorneoId();
    const r = useRutas();
    const { equipo, cargando, error } = useEquipo(equipoId!);
    // El torneo sale de la URL, así que la plantilla y las estadísticas
    // son las de ESTA temporada: ya no hay que adivinar cuál mostrar.
    const { filas } = useClasificacion(torneoId);

    if (cargando) return <section className="panel"><p>Cargando...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;
    if (!equipo) return <section className="panel"><p>No se encontró equipo.</p></section>;

    const activa: Tab = (TABS.find(([t]) => t === tab)?.[0] ?? 'plantilla') as Tab;
    const color = equipo.color ?? '#3b82f6';
    const meta = [equipo.sede, equipo.fundado ? `Fundado en ${equipo.fundado}` : null]
        .filter(Boolean)
        .join(' · ');

    const posicion = filas.findIndex((f) => f.equipoId === equipoId) + 1;
    const fila = filas.find((f) => f.equipoId === equipoId);

    return (
        <>
            <section className="cab-equipo" style={{ '--c': color } as CSSProperties}>
                <div className="ce-principal">
                    <div>
                        <div className="migas">
                            <Link to={r.equipos}>Equipos</Link> / {equipo.categoria}
                            <Link to={r.historico(equipoId!)} className="chip">
                                Histórico
                            </Link>
                        </div>
                        <h1>{equipo.nombre}</h1>
                        {meta && <div className="ce-meta">{meta}</div>}
                    </div>
                </div>
                {fila && (
                    <div className="ce-stats">
                        <div className="kpi">
                            <b>{posicion}.º</b>
                            <span>posición</span>
                        </div>
                        <div className="kpi">
                            <b>
                                {fila.pg}–{fila.pp}
                            </b>
                            <span>récord</span>
                        </div>
                        <div className="kpi">
                            <b>
                                {fila.setsFavor}–{fila.setsContra}
                            </b>
                            <span>sets</span>
                        </div>
                        <div className="kpi">
                            <b>{fila.puntos}</b>
                            <span>puntos</span>
                        </div>
                    </div>
                )}
            </section>

            <nav className="tabs tabs-internas">
                {TABS.map(([t, nombre]) => (
                    <NavLink
                        key={t}
                        to={r.equipoTab(equipoId!, t)}
                        className={`tab ${activa === t ? 'activo' : ''}`}
                    >
                        {nombre}
                    </NavLink>
                ))}
            </nav>

            {activa === 'plantilla' && <TabPlantilla equipoId={equipoId!} torneoId={torneoId} />}
            {activa === 'estadisticas' && (
                <TabEstadisticas equipoId={equipoId!} torneoId={torneoId} color={color} />
            )}
            {activa === 'partidos' && <TabPartidos equipoId={equipoId!} torneoId={torneoId} />}
        </>
    );
}
