import { NavLink, Outlet, Link } from 'react-router';
import { useTorneo } from './useTorneo';
import { useRutas, useTorneoId } from './rutas';
import { useAuth } from '../auth/AuthContext';
import type { Rol } from '../../api/auth';

const ROLES_CAPTURA: Rol[] = ['capturador', 'administrador'];

// El marco de un torneo: su encabezado y la barra de pestañas. Todo lo
// que se navega adentro (equipos, partidos, scouting, captura) se pinta
// en el Outlet sin perder de vista en qué torneo estamos.
export function LayoutTorneo() {
    const torneoId = useTorneoId();
    const { torneo, cargando, error } = useTorneo(torneoId);
    const r = useRutas();
    const { usuario } = useAuth();
    const puedeCapturar = usuario !== null && ROLES_CAPTURA.includes(usuario.rol);

    if (cargando) return <main><p>Cargando torneo...</p></main>;
    if (error) return <main><p>Error: {error}</p></main>;
    if (!torneo) return <main><p>No se encontró el torneo.</p></main>;

    const clase = ({ isActive }: { isActive: boolean }) => `tab ${isActive ? 'activo' : ''}`;
    const fechas =
        torneo.fechaInicio && torneo.fechaFin ? `${torneo.fechaInicio} al ${torneo.fechaFin}` : null;

    return (
        <main>
            <section className="panel">
                <div className="migas">
                    <Link to="/">Torneos</Link> / {torneo.categoria}
                </div>
                <h1>{torneo.nombre}</h1>
                <div className="ce-meta">
                    Temporada {torneo.temporada}
                    {fechas ? ` · ${fechas}` : ''}
                </div>
            </section>

            <nav className="tabs">
                {/* `end` para que "Posiciones" solo se encienda en el
                    índice y no en todas las rutas hijas. */}
                <NavLink to={r.posiciones} end className={clase}>
                    Posiciones
                </NavLink>
                <NavLink to={r.equipos} className={clase}>
                    Equipos
                </NavLink>
                <NavLink to={r.partidos} className={clase}>
                    Partidos
                </NavLink>
                <NavLink to={r.tops} className={clase}>
                    Tops
                </NavLink>
                <NavLink to={r.scouting} className={clase}>
                    Scouting
                </NavLink>
                {puedeCapturar && (
                    <NavLink to={r.captura} className={clase}>
                        Capturar
                    </NavLink>
                )}
            </nav>

            <Outlet />
        </main>
    );
}
