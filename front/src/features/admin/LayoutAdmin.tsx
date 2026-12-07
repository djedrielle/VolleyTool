import { NavLink, Outlet, Link } from 'react-router';
import { useAuth } from '../auth/AuthContext';

// El marco de la administración. Vive fuera de la navegación por
// torneo: acá se administra el catálogo completo de la plataforma.
export function LayoutAdmin() {
    const { usuario } = useAuth();
    const clase = ({ isActive }: { isActive: boolean }) => `tab ${isActive ? 'activo' : ''}`;

    return (
        <main>
            <section className="panel">
                <div className="migas">
                    <Link to="/">Inicio</Link> / Administración
                </div>
                <h1>Administración</h1>
                <div className="ce-meta">
                    Catálogo de la plataforma. Entraste como {usuario?.rol}.
                </div>
            </section>

            <nav className="tabs">
                <NavLink to="/admin/equipos" className={clase}>
                    Equipos
                </NavLink>
                <NavLink to="/admin/torneos" className={clase}>
                    Torneos
                </NavLink>
                <NavLink to="/admin/partidos" className={clase}>
                    Partidos
                </NavLink>
                <NavLink to="/admin/jugadores" className={clase}>
                    Jugadoras
                </NavLink>
                {/* Las cuentas son potestad exclusiva del super_admin. */}
                {usuario?.rol === 'super_admin' && (
                    <NavLink to="/admin/usuarios" className={clase}>
                        Cuentas
                    </NavLink>
                )}
            </nav>

            <Outlet />
        </main>
    );
}
