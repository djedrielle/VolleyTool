import { useState, type FormEvent } from 'react';
import {
    listarEquipos,
    crearEquipo,
    actualizarEquipo,
    type Equipo,
    type NuevoEquipo,
} from '../../api/equipos';
import { useLista } from './useLista';
import { Campo, AccionesFormulario } from './Campo';

const VACIO: NuevoEquipo = {
    nombre: '',
    corto: '',
    categoria: 'femenino',
    provincia: '',
    sede: '',
    color: '#3b82f6',
    fundado: null,
};

export function PaginaEquiposAdmin() {
    const { datos: equipos, cargando, error, recargar } = useLista(listarEquipos);
    const [form, setForm] = useState<NuevoEquipo | null>(null);
    const [editandoId, setEditandoId] = useState<string | null>(null);
    const [guardando, setGuardando] = useState(false);
    const [fallo, setFallo] = useState<string | null>(null);

    function abrirNuevo() {
        setEditandoId(null);
        setFallo(null);
        setForm(VACIO);
    }

    function abrirEdicion(e: Equipo) {
        setEditandoId(e.id);
        setFallo(null);
        setForm({
            nombre: e.nombre,
            corto: e.corto,
            categoria: e.categoria,
            provincia: e.provincia ?? '',
            sede: e.sede ?? '',
            color: e.color ?? '#3b82f6',
            fundado: e.fundado ? Number(e.fundado) : null,
        });
    }

    async function guardar(ev: FormEvent) {
        ev.preventDefault();
        if (!form) return;
        setGuardando(true);
        setFallo(null);
        try {
            if (editandoId) await actualizarEquipo(editandoId, form);
            else await crearEquipo(form);
            setForm(null);
            setEditandoId(null);
            await recargar();
        } catch (e) {
            setFallo((e as Error).message);
        } finally {
            setGuardando(false);
        }
    }

    const set = (cambio: Partial<NuevoEquipo>) => setForm((f) => (f ? { ...f, ...cambio } : f));

    return (
        <>
            <section className="panel">
                <div className="panel-cab">
                    <h2>Equipos ({equipos.length})</h2>
                    {!form && (
                        <button type="button" className="boton boton-primario" onClick={abrirNuevo}>
                            ＋ Nuevo equipo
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
                                    <th>Corto</th>
                                    <th>Categoría</th>
                                    <th className="izq">Provincia</th>
                                    <th />
                                </tr>
                            </thead>
                            <tbody>
                                {equipos.map((e) => (
                                    <tr key={e.id}>
                                        <td className="izq">{e.nombre}</td>
                                        <td>{e.corto}</td>
                                        <td>{e.categoria}</td>
                                        <td className="izq">{e.provincia ?? '—'}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="boton boton-mini"
                                                onClick={() => abrirEdicion(e)}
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
                    <h2>{editandoId ? 'Editar equipo' : 'Nuevo equipo'}</h2>
                    <form onSubmit={guardar} className="form-jugador">
                        <Campo etiqueta="Nombre">
                            <input
                                value={form.nombre}
                                onChange={(e) => set({ nombre: e.target.value })}
                                required
                            />
                        </Campo>
                        <Campo etiqueta="Nombre corto">
                            <input
                                value={form.corto}
                                onChange={(e) => set({ corto: e.target.value })}
                                maxLength={8}
                                required
                            />
                        </Campo>
                        <Campo etiqueta="Categoría">
                            <select
                                value={form.categoria}
                                onChange={(e) =>
                                    set({ categoria: e.target.value as NuevoEquipo['categoria'] })
                                }
                            >
                                <option value="femenino">Femenino</option>
                                <option value="masculino">Masculino</option>
                            </select>
                        </Campo>
                        <Campo etiqueta="Provincia">
                            <input
                                value={form.provincia ?? ''}
                                onChange={(e) => set({ provincia: e.target.value })}
                            />
                        </Campo>
                        <Campo etiqueta="Sede">
                            <input
                                value={form.sede ?? ''}
                                onChange={(e) => set({ sede: e.target.value })}
                            />
                        </Campo>
                        <Campo etiqueta="Año de fundación">
                            <input
                                type="number"
                                value={form.fundado ?? ''}
                                onChange={(e) =>
                                    set({ fundado: e.target.value ? Number(e.target.value) : null })
                                }
                            />
                        </Campo>
                        <Campo etiqueta="Color">
                            <input
                                type="color"
                                value={form.color ?? '#3b82f6'}
                                onChange={(e) => set({ color: e.target.value })}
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
