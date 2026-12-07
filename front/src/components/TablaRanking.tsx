import { Link } from 'react-router';
import type { TotalesJugador } from '../api/metricas';
import type { Ranking } from '../features/tops/rankings';
import { useRutas } from '../features/torneos/rutas';

type Props = {
    ranking: Ranking;
    filas: TotalesJugador[];
    nombreJugador: (jugadorId: string) => string;
    nombreEquipo: (equipoId: string) => string;
};

// Una sola tabla para los ocho rankings: la definición dice qué se
// ordena y qué columnas de contexto acompañan.
export function TablaRanking({ ranking, filas, nombreJugador, nombreEquipo }: Props) {
    const r = useRutas();

    return (
        <div className="tabla-envoltura">
            <table className="tabla">
                <thead>
                    <tr>
                        <th>#</th>
                        <th className="izq">Jugadora</th>
                        <th className="izq">Equipo</th>
                        <th>{ranking.etiquetaValor}</th>
                        {ranking.columnas.map((c) => (
                            <th key={c.eti}>{c.eti}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {filas.map((t, i) => (
                        <tr key={t.jugadorId} className={i === 0 ? 'lider' : ''}>
                            <td>{i + 1}</td>
                            <td className="izq">
                                <Link className="link-equipo" to={r.jugador(t.jugadorId)}>
                                    {nombreJugador(t.jugadorId)}
                                </Link>
                            </td>
                            <td className="izq">
                                <Link className="link-equipo" to={r.equipo(t.equipoId)}>
                                    {nombreEquipo(t.equipoId)}
                                </Link>
                            </td>
                            <td>
                                <b>{ranking.formato(ranking.valor(t))}</b>
                            </td>
                            {ranking.columnas.map((c) => (
                                <td key={c.eti}>{c.texto(t)}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
