import { Link } from 'react-router';
import type { Partido, EstadoPartido } from '../api/partidos';
import type { SetPartido } from '../api/captura';
import { fFecha, fHora, setsGanados } from '../lib/formato';
import { rutasDe } from '../features/torneos/rutas';

const ETIQUETA: Record<EstadoPartido, string> = {
    programado: 'Programado',
    en_vivo: '● En vivo',
    finalizado: 'Finalizado',
    suspendido: 'Suspendido',
};

const CLASE: Record<EstadoPartido, string> = {
    programado: 'badge badge-prog',
    en_vivo: 'badge badge-vivo',
    finalizado: 'badge',
    suspendido: 'badge',
};

type Props = {
    partido: Partido;
    nombreDe: (equipoId: string) => string;
    // Los sets son opcionales: sin ellos la tarjeta muestra la hora en
    // vez del marcador, que es lo correcto para un partido programado.
    sets?: SetPartido[];
};

// La tarjeta de un partido, igual en el inicio, en el calendario y en la
// ficha del equipo.
export function TarjetaPartido({ partido, nombreDe, sets }: Props) {
    const [sl, sv] = sets ? setsGanados(sets) : [0, 0];
    const hayMarcador = sets !== undefined && sets.some((s) => s.cerrado);

    return (
        <Link to={rutasDe(partido.torneoId).partido(partido.id)} className="tarjeta tarjeta-partido">
            <div className="tp-meta">
                <span>
                    {fFecha(partido.fechaHora)} · {fHora(partido.fechaHora)}
                    {partido.jornada ? ` · J${partido.jornada}` : ''}
                </span>
                <span className={CLASE[partido.estado]}>{ETIQUETA[partido.estado]}</span>
            </div>
            <div className="tp-cuerpo">
                <div className="tp-equipo">
                    <span>{nombreDe(partido.equipoLocalId)}</span>
                </div>
                <div className="tp-centro">
                    {hayMarcador ? (
                        <>
                            <div className="marcador-sets">
                                <b>{sl}</b>
                                <span>–</span>
                                <b>{sv}</b>
                            </div>
                            <div className="detalle-sets">
                                {sets!
                                    .filter((s) => s.cerrado)
                                    .map((s) => `${s.puntosCasa}-${s.puntosVisita}`)
                                    .join(' · ')}
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="marcador-sets hora-prog">{fHora(partido.fechaHora)}</div>
                            <div className="detalle-sets">{partido.sede ?? 'Sede por confirmar'}</div>
                        </>
                    )}
                </div>
                <div className="tp-equipo tp-der">
                    <span>{nombreDe(partido.equipoVisitaId)}</span>
                </div>
            </div>
        </Link>
    );
}
