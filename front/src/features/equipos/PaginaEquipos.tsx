import { Link } from 'react-router';
import { TarjetaEquipo } from '../../components/TarjetaEquipo';
import { useEquiposDelTorneo } from './useEquiposDelTorneo';
import { useRutas, useTorneoId } from '../torneos/rutas';

// Los equipos de ESTE torneo, no el directorio nacional: dentro de un
// torneo solo interesan los que compiten en él.
export function PaginaEquipos() {
    const torneoId = useTorneoId();
    const { equipos, cargando, error } = useEquiposDelTorneo(torneoId);
    const r = useRutas();

    if (cargando) return <section className="panel"><p>Cargando equipos...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;

    if (equipos.length === 0) {
        return (
            <section className="panel">
                <p className="vacio">Este torneo todavía no tiene equipos inscritos.</p>
            </section>
        );
    }

    return (
        <div className="grid-tarjetas">
            {equipos.map((equipo) => (
                <Link key={equipo.id} to={r.equipo(equipo.id)} className="tarjeta tarjeta-equipo">
                    <TarjetaEquipo
                        nombre={equipo.nombre}
                        provincia={equipo.provincia}
                        categoria={equipo.categoria}
                    />
                </Link>
            ))}
        </div>
    );
}
