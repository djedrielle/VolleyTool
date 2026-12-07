import { useState, type FormEvent } from 'react';
import {
    listarTorneos,
    crearTorneo,
    actualizarTorneo,
    type Torneo,
    type NuevoTorneo,
} from '../../api/torneos';
import { useLista } from './useLista';
import { Campo, AccionesFormulario } from './Campo';

const anioActual = new Date().getFullYear();

const VACIO: NuevoTorneo = {
    nombre: '',
    temporada: anioActual,
    categoria: 'femenino',
    fechaInicio: '',
    fechaFin: '',
    formato: '',
};

export function PaginaTorneosAdmin() {
    const { datos: torneos, cargando, error, recargar } = useLista(listarTorneos);
    const [form, setForm] = useState<NuevoTorneo | null>(null);
    const [editandoId, setEditandoId] = useState<string | null>(null);
    const [guardando, setGuardando] = useState(false);
    const [fallo, setFallo] = useState<string | null>(null);

    function abrirEdicion(t: Torneo) {
        setEditandoId(t.id);
        setFallo(null);
        setForm({
            nombre: t.nombre,
            temporada: t.temporada,
            categoria: t.categoria,
            fechaInicio: t.fechaInicio ?? '',
            fechaFin: t.fechaFin ?? '',
            formato: t.formato ?? '',
        });
    }

    async function guardar(ev: FormEvent) {
        ev.preventDefault();
        if (!form) return;
        setGuardando(true);
        setFallo(null);
        try {
            // Las fechas vacías van como null, no como cadena vacía: el
            // dominio distingue "sin fecha" de "fecha mal escrita".
            const datos = {
                ...form,
                fechaInicio: form.fechaInicio || null,
                fechaFin: form.fechaFin || null,
                formato: form.formato || null,
            };
            if (editandoId) await actualizarTorneo(editandoId, datos);
            else await crearTorneo(datos);
            setForm(null);
            setEditandoId(null);
            await recargar();
        } catch (e) {
            setFallo((e as Error).message);
        } finally {
            setGuardando(false);
        }
    }

    const set = (cambio: Partial<NuevoTorneo>) => setForm((f) => (f ? { ...f, ...cambio } : f));

    return (
        <>
            <section className="panel">
                <div className="panel-cab">
                    <h2>Torneos ({torneos.length})</h2>
                    {!form && (
                        <button
                            type="button"
                            className="boton boton-primario"
                            onClick={() => {
                                setEditandoId(null);
                                setFallo(null);
                                setForm(VACIO);
                            }}
                        >
                            ＋ Nuevo torneo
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
                                    <th className="izq">Nombre</th>
                                    <th>Temporada</th>
                                    <th>Categoría</th>
                                    <th className="izq">Fechas</th>
                                    <th />
                                </tr>
                            </thead>
                            <tbody>
                                {torneos.map((t) => (
                                    <tr key={t.id}>
                                        <td className="izq">{t.nombre}</td>
                                        <td>{t.temporada}</td>
                                        <td>{t.categoria}</td>
                                        <td className="izq">
                                            {t.fechaInicio && t.fechaFin
                                                ? `${t.fechaInicio} al ${t.fechaFin}`
                                                : '—'}
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className="boton boton-mini"
                                                onClick={() => abrirEdicion(t)}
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
                    <h2>{editandoId ? 'Editar torneo' : 'Nuevo torneo'}</h2>
                    <form onSubmit={guardar} className="form-jugador">
                        <Campo etiqueta="Nombre">
                            <input
                                value={form.nombre}
                                onChange={(e) => set({ nombre: e.target.value })}
                                required
                            />
                        </Campo>
                        <Campo etiqueta="Temporada">
                            <input
                                type="number"
                                value={form.temporada}
                                onChange={(e) => set({ temporada: Number(e.target.value) })}
                                required
                            />
                        </Campo>
                        <Campo etiqueta="Categoría">
                            <select
                                value={form.categoria}
                                onChange={(e) =>
                                    set({ categoria: e.target.value as NuevoTorneo['categoria'] })
                                }
                            >
                                <option value="femenino">Femenino</option>
                                <option value="masculino">Masculino</option>
                            </select>
                        </Campo>
                        <Campo etiqueta="Formato">
                            <input
                                value={form.formato ?? ''}
                                onChange={(e) => set({ formato: e.target.value })}
                                placeholder="Todos contra todos"
                            />
                        </Campo>
                        <Campo etiqueta="Inicio">
                            <input
                                type="date"
                                value={form.fechaInicio ?? ''}
                                onChange={(e) => set({ fechaInicio: e.target.value })}
                            />
                        </Campo>
                        <Campo etiqueta="Fin">
                            <input
                                type="date"
                                value={form.fechaFin ?? ''}
                                onChange={(e) => set({ fechaFin: e.target.value })}
                            />
                        </Campo>
                        <div className="c2">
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
