import { useParams, Link, NavLink } from 'react-router';
import type { CSSProperties } from 'react';
import { useEquipo } from './useEquipo';
import { useTorneoActual } from './useTorneoActual';
import { TabPlantilla } from './TabPlantilla';
import { TabEstadisticas } from './TabEstadisticas';
import { TabPartidos } from './TabPartidos';
import { TorneoActual } from './TorneoActual';

const TABS = [
    ['plantilla', 'Plantilla'],
    ['estadisticas', 'Estadísticas'],
    ['partidos', 'Partidos'],
    ['posiciones', 'Posiciones'],
] as const;

type Tab = (typeof TABS)[number][0];

export function PaginaEquipo() {
    const { id, tab } = useParams();
    const { equipo, cargando, error } = useEquipo(id!);
    // El torneo activo da el contexto de todas las pestañas: de qué
    // temporada son la plantilla y las estadísticas que se muestran.
    const { torneo, filas } = useTorneoActual(id!);

    if (cargando) return <p>Cargando...</p>;
    if (error) return <p>Error: {error}</p>;
    if (!equipo) return <p>No se encontró equipo.</p>;

    const activa: Tab = (TABS.find(([t]) => t === tab)?.[0] ?? 'plantilla') as Tab;
    const color = equipo.color ?? '#3b82f6';
    const meta = [equipo.sede, equipo.fundado ? `Fundado en ${equipo.fundado}` : null]
        .filter(Boolean)
        .join(' · ');

    // La posición y el récord salen de la tabla del torneo activo.
    const posicion = filas.findIndex((f) => f.equipoId === id) + 1;
    const fila = filas.find((f) => f.equipoId === id);

    return (
        <main>
            <section className="cab-equipo" style={{ '--c': color } as CSSProperties}>
                <div className="ce-principal">
                    <div>
                        <div className="migas">
                            <Link to="/equipos">Equipos</Link> / {equipo.categoria}
                            <Link to={`/equipos/${id}/historico`} className="chip">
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

            <nav className="tabs">
                {TABS.map(([t, nombre]) => (
                    <NavLink
                        key={t}
                        to={`/equipos/${id}/${t}`}
                        className={`tab ${activa === t ? 'activo' : ''}`}
                    >
                        {nombre}
                    </NavLink>
                ))}
            </nav>

            {!torneo && activa !== 'partidos' && (
                <section className="panel">
                    <p className="vacio">
                        Este equipo no tiene un torneo activo en este momento. La plantilla y las
                        estadísticas se muestran del último torneo con datos.
                    </p>
                </section>
            )}

            {activa === 'plantilla' && <TabPlantilla equipoId={id!} torneoId={torneo?.id ?? ''} />}
            {activa === 'estadisticas' && torneo && (
                <TabEstadisticas equipoId={id!} torneoId={torneo.id} color={color} />
            )}
            {activa === 'partidos' && <TabPartidos equipoId={id!} />}
            {activa === 'posiciones' && <TorneoActual equipoId={id!} />}
        </main>
    );
}
