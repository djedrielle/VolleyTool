import { Routes, Route, NavLink, Link } from 'react-router'
import { PaginaInicio } from './features/inicio/PaginaInicio'
import { LayoutTorneo } from './features/torneos/LayoutTorneo'
import { PaginaTorneo } from './features/torneos/PaginaTorneo'
import { PaginaEquipos } from './features/equipos/PaginaEquipos'
import { PaginaEquipo } from './features/equipos/PaginaEquipo'
import { PaginaHistorico } from './features/equipos/PaginaHistorico'
import { PaginaPartidos } from './features/partidos/PaginaPartidos'
import { PaginaPartido } from './features/partidos/PaginaPartido'
import { PaginaJugador } from './features/jugadores/PaginaJugador'
import { PaginaScouting } from './features/scouting/PaginaScouting'
import { PaginaTops } from './features/tops/PaginaTops'
import { PaginaLogin } from './features/auth/PaginaLogin'
import { PaginaCaptura } from './features/captura/PaginaCaptura'
import { PaginaCapturaPartido } from './features/captura/PaginaCapturaPartido'
import { LayoutAdmin } from './features/admin/LayoutAdmin'
import { PaginaEquiposAdmin } from './features/admin/PaginaEquiposAdmin'
import { PaginaTorneosAdmin } from './features/admin/PaginaTorneosAdmin'
import { PaginaPartidosAdmin } from './features/admin/PaginaPartidosAdmin'
import { PaginaJugadorasAdmin } from './features/admin/PaginaJugadorasAdmin'
import { PaginaUsuariosAdmin } from './features/admin/PaginaUsuariosAdmin'
import { RutaProtegida } from './components/RutaProtegida'
import { useAuth } from './features/auth/AuthContext'
import type { Rol } from './api/auth'

const ROLES_CAPTURA: Rol[] = ['equipo', 'super_admin'];
const ROLES_ADMIN: Rol[] = ['admin', 'super_admin'];

// La navegación vive DENTRO del torneo (ver LayoutTorneo), no acá
// arriba: la cabecera global solo guarda la marca y la sesión.
function App() {
  const { usuario, logout } = useAuth();
  const esAdmin = usuario !== null && ROLES_ADMIN.includes(usuario.rol);

  return (
    <>
      <header className="cabecera">
        <Link to="/" className="marca">
          VolleyTool <span className="badge-cr">CR</span>
        </Link>
        <nav className="principal">
          {esAdmin && (
            <NavLink to="/admin" className={({ isActive }) => (isActive ? 'activo' : '')}>
              Administración
            </NavLink>
          )}
          {usuario ? (
            <button type="button" onClick={logout}>Salir ({usuario.email})</button>
          ) : (
            <NavLink to="/login" className={({ isActive }) => (isActive ? 'activo' : '')}>Entrar</NavLink>
          )}
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<PaginaInicio />} />
        <Route path="/login" element={<PaginaLogin />} />

        {/* Todo lo de un torneo cuelga de su marco, que mantiene el
            encabezado y las pestañas mientras se navega adentro. */}
        <Route path="/torneos/:torneoId" element={<LayoutTorneo />}>
          <Route index element={<PaginaTorneo />} />
          <Route path="equipos" element={<PaginaEquipos />} />
          {/* `historico` es un segmento fijo, así que gana sobre `:tab`. */}
          <Route path="equipos/:equipoId/historico" element={<PaginaHistorico />} />
          <Route path="equipos/:equipoId" element={<PaginaEquipo />} />
          <Route path="equipos/:equipoId/:tab" element={<PaginaEquipo />} />
          <Route path="jugadores/:jugadorId" element={<PaginaJugador />} />
          <Route path="partidos" element={<PaginaPartidos />} />
          <Route path="partidos/:partidoId" element={<PaginaPartido />} />
          <Route path="tops" element={<PaginaTops />} />
          <Route path="tops/:categoria" element={<PaginaTops />} />
          <Route path="scouting" element={<PaginaScouting />} />
          <Route
            path="captura"
            element={
              <RutaProtegida roles={ROLES_CAPTURA}>
                <PaginaCaptura />
              </RutaProtegida>
            }
          />
          <Route
            path="captura/:partidoId"
            element={
              <RutaProtegida roles={ROLES_CAPTURA}>
                <PaginaCapturaPartido />
              </RutaProtegida>
            }
          />
        </Route>

        {/* La administración vive fuera de la navegación por torneo:
            acá se administra el catálogo completo. */}
        <Route
          path="/admin"
          element={
            <RutaProtegida roles={ROLES_ADMIN}>
              <LayoutAdmin />
            </RutaProtegida>
          }
        >
          <Route index element={<PaginaEquiposAdmin />} />
          <Route path="equipos" element={<PaginaEquiposAdmin />} />
          <Route path="torneos" element={<PaginaTorneosAdmin />} />
          <Route path="partidos" element={<PaginaPartidosAdmin />} />
          <Route path="jugadores" element={<PaginaJugadorasAdmin />} />
          <Route
            path="usuarios"
            element={
              <RutaProtegida roles={['super_admin']}>
                <PaginaUsuariosAdmin />
              </RutaProtegida>
            }
          />
        </Route>

        <Route path="*" element={<main><section className="panel"><h1>No encontramos esa página</h1><Link className="boton" to="/">Volver al inicio</Link></section></main>} />
      </Routes>
    </>
  );
}

export default App;
