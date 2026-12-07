import { Link } from 'react-router';
import { usePlantilla } from './usePlantilla';
import { edad } from '../metricas/calculos';
import { useRutas } from '../torneos/rutas';

// La plantilla inscrita del equipo en el torneo. El número y la
// posición salen de la inscripción; la altura y la edad, de la ficha
// personal.
export function TabPlantilla({ equipoId, torneoId }: { equipoId: string; torneoId: string }) {
    const { jugadores, cargando, error } = usePlantilla(equipoId, torneoId);
    const r = useRutas();

    if (cargando) return <section className="panel"><p>Cargando la plantilla...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;

    return (
        <section className="panel">
            <h2>Plantilla ({jugadores.length})</h2>
            {jugadores.length === 0 ? (
                <p className="vacio">Este equipo todavía no tiene jugadoras inscritas.</p>
            ) : (
                <div className="tabla-envoltura">
                    <table className="tabla">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th className="izq">Nombre</th>
                                <th className="izq">Posición</th>
                                <th>Edad</th>
                                <th>Altura</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jugadores.map((j) => (
                                <tr key={j.jugadorId}>
                                    <td>
                                        <b>{j.numero}</b>
                                    </td>
                                    <td className="izq">
                                        <Link className="link-equipo" to={r.jugador(j.jugadorId)}>
                                            {j.nombre}
                                        </Link>
                                        {j.esCapitan && <span className="badge badge-cap">C</span>}
                                    </td>
                                    <td className="izq">{j.posicion}</td>
                                    <td>{j.ficha ? edad(j.ficha.fechaNacimiento) : '—'}</td>
                                    <td>{j.ficha?.alturaCm ? `${j.ficha.alturaCm} cm` : '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
