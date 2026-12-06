import { Routes, Route, NavLink } from 'react-router'
import { PaginaInicio } from './features/inicio/PaginaInicio'
import { PaginaEquipos } from './features/equipos/PaginaEquipos'
import { PaginaEquipo } from './features/equipos/PaginaEquipo'
import { PaginaHistorico } from './features/equipos/PaginaHistorico'
import { PaginaTorneos } from './features/torneos/PaginaTorneos'
import { PaginaTorneo } from './features/torneos/PaginaTorneo'
import { PaginaPartidos } from './features/partidos/PaginaPartidos'
import { PaginaPartido } from './features/partidos/PaginaPartido'
import { PaginaJugador } from './features/jugadores/PaginaJugador'
import { PaginaScouting } from './features/scouting/PaginaScouting'
import { PaginaLogin } from './features/auth/PaginaLogin'
import { PaginaCaptura } from './features/captura/PaginaCaptura'
import { PaginaCapturaPartido } from './features/captura/PaginaCapturaPartido'
import { RutaProtegida } from './components/RutaProtegida'
import { useAuth } from './features/auth/AuthContext'
import type { Rol } from './api/auth'

const ROLES_CAPTURA: Rol[] = ['capturador', 'administrador'];

function App() {
  const { usuario, logout } = useAuth();
  const claseNav = ({ isActive }: { isActive: boolean }) => (isActive ? 'activo' : '');
  const puedeCapturar = usuario !== null && ROLES_CAPTURA.includes(usuario.rol);

  return (
    <>
      <header className="cabecera">
        <span className="marca">
          VolleyTool <span className="badge-cr">CR</span>
        </span>
        <nav className="principal">
          <NavLink to="/" end className={claseNav}>Inicio</NavLink>
          <NavLink to="/equipos" className={claseNav}>Equipos</NavLink>
          <NavLink to="/partidos" className={claseNav}>Partidos</NavLink>
          <NavLink to="/torneos" className={claseNav}>Torneos</NavLink>
          <NavLink to="/scouting" className={claseNav}>Scouting</NavLink>
          {puedeCapturar && <NavLink to="/captura" className={claseNav}>Capturar</NavLink>}
          {usuario ? (
            <button type="button" onClick={logout}>Salir ({usuario.email})</button>
          ) : (
            <NavLink to="/login" className={claseNav}>Entrar</NavLink>
          )}
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<PaginaInicio />} />
        <Route path="/login" element={<PaginaLogin />} />
        <Route path="/equipos" element={<PaginaEquipos />} />
        {/* `historico` es un segmento fijo, así que gana sobre `:tab`. */}
        <Route path="/equipos/:id/historico" element={<PaginaHistorico />} />
        <Route path="/equipos/:id" element={<PaginaEquipo />} />
        <Route path="/equipos/:id/:tab" element={<PaginaEquipo />} />
        <Route path="/jugadores/:id" element={<PaginaJugador />} />
        <Route path="/partidos" element={<PaginaPartidos />} />
        <Route path="/partidos/:id" element={<PaginaPartido />} />
        <Route path="/torneos" element={<PaginaTorneos />} />
        <Route path="/torneos/:id" element={<PaginaTorneo />} />
        <Route path="/scouting" element={<PaginaScouting />} />
        <Route
          path="/captura"
          element={
            <RutaProtegida roles={ROLES_CAPTURA}>
              <PaginaCaptura />
            </RutaProtegida>
          }
        />
        <Route
          path="/captura/:partidoId"
          element={
            <RutaProtegida roles={ROLES_CAPTURA}>
              <PaginaCapturaPartido />
            </RutaProtegida>
          }
        />
        <Route path="*" element={<main><section className="panel"><h1>No encontramos esa página</h1></section></main>} />
      </Routes>
    </>
  );
}

export default App;
