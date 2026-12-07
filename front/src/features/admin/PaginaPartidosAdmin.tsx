import { useState, type FormEvent } from 'react';
import {
    listarPartidos,
    crearPartido,
    actualizarPartido,
    type Partido,
    type NuevoPartido,
    type EstadoPartido,
} from '../../api/partidos';
import { listarEquipos } from '../../api/equipos';
import { listarTorneos } from '../../api/torneos';
import { useLista } from './useLista';
import { Campo, AccionesFormulario } from './Campo';
import { fFecha, fHora } from '../../lib/formato';

const ESTADOS: EstadoPartido[] = ['programado', 'en_vivo', 'finalizado', 'suspendido'];

// El input datetime-local quiere "YYYY-MM-DDTHH:mm" en hora local.
const aLocal = (iso: string) => {
    const d = new Date(iso);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export function PaginaPartidosAdmin() {
    const { datos: partidos, cargando, error, recargar } = useLista(listarPartidos);
    const { datos: equipos } = useLista(listarEquipos);
    const { datos: torneos } = useLista(listarTorneos);
    const [form, setForm] = useState<NuevoPartido | null>(null);
    const [editandoId, setEditandoId] = useState<string | null>(null);
    const [guardando, setGuardando] = useState(false);
    const [fallo, setFallo] = useState<string | null>(null);

    const nombreDe = (id: string) => equipos.find((e) => e.id === id)?.nombre ?? id;
    const torneoDe = (id: string) => torneos.find((t) => t.id === id)?.nombre ?? id;

    function abrirNuevo() {
        setEditandoId(null);
        setFallo(null);
        setForm({
            torneoId: torneos[0]?.id ?? '',
            fechaHora: '',
            equipoLocalId: '',
            equipoVisitaId: '',
            jornada: null,
            sede: '',
            estado: 'programado',
        });
    }

    function abrirEdicion(p: Partido) {
        setEditandoId(p.id);
        setFallo(null);
        setForm({
            torneoId: p.torneoId,
            fechaHora: aLocal(p.fechaHora),
            equipoLocalId: p.equipoLocalId,
            equipoVisitaId: p.equipoVisitaId,
            jornada: p.jornada,
            sede: p.sede ?? '',
            estado: p.estado,
        });
    }

    async function guardar(ev: FormEvent) {
        ev.preventDefault();
        if (!form) return;
        setGuardando(true);
        setFallo(null);
        try {
            const fechaHora = new Date(form.fechaHora).toISOString();
            if (editandoId) {
                // Al editar no se cambian los equipos: un partido no
                // existe sin sus dos participantes.
                await actualizarPartido(editandoId, {
                    fechaHora,
                    jornada: form.jornada,
                    sede: form.sede || null,
                    estado: form.estado,
                });
            } else {
                await crearPartido({ ...form, fechaHora, sede: form.sede || null });
            }
            setForm(null);
            setEditandoId(null);
            await recargar();
        } catch (e) {
            setFallo((e as Error).message);
        } finally {
            setGuardando(false);
        }
    }

    const set = (cambio: Partial<NuevoPartido>) => setForm((f) => (f ? { ...f, ...cambio } : f));

    return (
        <>
            <section className="panel">
                <div className="panel-cab">
                    <h2>Partidos ({partidos.length})</h2>
                    {!form && (
                        <button type="button" className="boton boton-primario" onClick={abrirNuevo}>
                            ＋ Programar partido
                        </button>
                    )}
                </div>

                {cargando && <p>Cargando...</p>}
                {error && <p className="error">{error}</p>}

                {!cargando && (
                    <div className="tabla-envoltura">
                        <table className="tabla">
                            <thead>
                                <tr>
                                    <th className="izq">Fecha</th>
                                    <th className="izq">Torneo</th>
                                    <th className="izq">Partido</th>
                                    <th>Estado</th>
                                    <th />
                                </tr>
                            </thead>
                            <tbody>
                                {partidos.map((p) => (
                                    <tr key={p.id}>
                                        <td className="izq">
                                            {fFecha(p.fechaHora)} {fHora(p.fechaHora)}
                                        </td>
                                        <td className="izq">{torneoDe(p.torneoId)}</td>
                                        <td className="izq">
                                            {nombreDe(p.equipoLocalId)} vs {nombreDe(p.equipoVisitaId)}
                                        </td>
                                        <td>{p.estado}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="boton boton-mini"
                                                onClick={() => abrirEdicion(p)}
                                            >
                                                Editar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {form && (
                <section className="panel">
                    <h2>{editandoId ? 'Editar partido' : 'Programar partido'}</h2>
                    <form onSubmit={guardar} className="form-jugador">
                        <Campo etiqueta="Torneo">
                            <select
                                value={form.torneoId}
                                onChange={(e) => set({ torneoId: e.target.value })}
                                disabled={editandoId !== null}
                                required
                            >
                                <option value="">— escoger —</option>
                                {torneos.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.nombre} · {t.temporada}
                                    </option>
                                ))}
                            </select>
                        </Campo>
                        <Campo etiqueta="Fecha y hora">
                            <input
                                type="datetime-local"
                                value={form.fechaHora}
                                onChange={(e) => set({ fechaHora: e.target.value })}
                                required
                            />
                        </Campo>
                        <Campo etiqueta="Local">
                            <select
                                value={form.equipoLocalId}
                                onChange={(e) => set({ equipoLocalId: e.target.value })}
                                disabled={editandoId !== null}
                                required
                            >
                                <option value="">— escoger —</option>
                                {equipos.map((e) => (
                                    <option key={e.id} value={e.id}>
                                        {e.nombre}
                                    </option>
                                ))}
                            </select>
                        </Campo>
                        <Campo etiqueta="Visita">
                            <select
                                value={form.equipoVisitaId}
                                onChange={(e) => set({ equipoVisitaId: e.target.value })}
                                disabled={editandoId !== null}
                                required
                            >
                                <option value="">— escoger —</option>
                                {equipos
                                    .filter((e) => e.id !== form.equipoLocalId)
                                    .map((e) => (
                                        <option key={e.id} value={e.id}>
                                            {e.nombre}
                                        </option>
                                    ))}
                            </select>
                        </Campo>
                        <Campo etiqueta="Jornada">
                            <input
                                type="number"
                                value={form.jornada ?? ''}
                                onChange={(e) =>
                                    set({ jornada: e.target.value ? Number(e.target.value) : null })
                                }
                            />
                        </Campo>
                        <Campo etiqueta="Sede">
                            <input
                                value={form.sede ?? ''}
                                onChange={(e) => set({ sede: e.target.value })}
                            />
                        </Campo>
                        <Campo etiqueta="Estado">
                            <select
                                value={form.estado}
                                onChange={(e) => set({ estado: e.target.value as EstadoPartido })}
                            >
                                {ESTADOS.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                        </Campo>
                        <div className="c2">
                            {editandoId && (
                                <p className="nota">
                                    Los equipos no se cambian: si están mal, programá el partido de
                                    nuevo.
                                </p>
                            )}
                            <AccionesFormulario
                                guardando={guardando}
                                error={fallo}
                                onCancelar={() => setForm(null)}
                            />
                        </div>
                    </form>
                </section>
            )}
        </>
    );
}
