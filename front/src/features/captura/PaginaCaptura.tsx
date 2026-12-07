import { useState } from 'react';
import { Link } from 'react-router';
import { usePartidos } from '../partidos/usePartidos';
import { useEquipos } from '../equipos/useEquipos';
import { useRutas, useTorneoId } from '../torneos/rutas';
import { useAuth } from '../auth/AuthContext';
import type { EstadoPartido } from '../../api/partidos';

const ETIQUETA_ESTADO: Record<EstadoPartido, string> = {
    programado: 'Programado',
    en_vivo: '● En vivo',
    finalizado: 'Finalizado',
    suspendido: 'Suspendido',
};

const CLASE_ESTADO: Record<EstadoPartido, string> = {
    programado: 'badge badge-prog',
    en_vivo: 'badge badge-vivo',
    finalizado: 'badge',
    suspendido: 'badge',
};

const fecha = (iso: string) =>
    new Date(iso).toLocaleDateString('es-CR', { day: '2-digit', month: 'short' });

const hora = (iso: string) =>
    new Date(iso).toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' });

// La puerta de entrada a la planilla: escoger qué partido se va a
// capturar. Se ordenan por cercanía a hoy, que es casi siempre el que el
// capturador anda buscando.
export function PaginaCaptura() {
    const torneoId = useTorneoId();
    const r = useRutas();
    const { usuario } = useAuth();
    // Una cuenta de equipo solo ve sus propios partidos. El backend lo
    // exige igual; acotarlo acá evita ofrecer lo que va a dar 403.
    const { partidos, cargando, error } = usePartidos({
        torneoId,
        ...(usuario?.alcance ? { equipoId: usuario.alcance } : {}),
    });
    const { equipos } = useEquipos();
    // La hora se toma una sola vez al montar: si no, el orden bailaría
    // en cada render.
    const [ahora] = useState(() => Date.now());

    if (cargando) return <section className="panel"><p>Cargando partidos...</p></section>;
    if (error) return <section className="panel"><p>Error: {error}</p></section>;

    const nombreDe = (id: string) => equipos.find((e) => e.id === id)?.nombre ?? id;

    const ordenados = [...partidos].sort(
        (a, b) =>
            Math.abs(Date.parse(a.fechaHora) - ahora) - Math.abs(Date.parse(b.fechaHora) - ahora),
    );

    return (
        <>
            <section className="panel">
                <h2>Captura en vivo</h2>
                <p>Escogé el partido que vas a capturar.</p>
            </section>

            {ordenados.length === 0 ? (
                <section className="panel">
                    <p className="vacio">
                        {usuario?.alcance
                            ? 'Tu equipo no tiene partidos en este torneo.'
                            : 'Este torneo todavía no tiene partidos programados.'}
                    </p>
                </section>
            ) : (
                <div className="grid-tarjetas">
                    {ordenados.map((p) => (
                        <Link key={p.id} to={r.capturaPartido(p.id)} className="tarjeta tarjeta-partido">
                            <div className="tp-meta">
                                <span>
                                    {fecha(p.fechaHora)} · {hora(p.fechaHora)}
                                    {p.jornada ? ` · J${p.jornada}` : ''}
                                </span>
                                <span className={CLASE_ESTADO[p.estado]}>
                                    {ETIQUETA_ESTADO[p.estado]}
                                </span>
                            </div>
                            <div className="tp-cuerpo">
                                <div className="tp-equipo">
                                    <span>{nombreDe(p.equipoLocalId)}</span>
                                </div>
                                <div className="tp-centro">
                                    <div className="detalle-sets">vs</div>
                                </div>
                                <div className="tp-equipo tp-der">
                                    <span>{nombreDe(p.equipoVisitaId)}</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </>
    );
}
