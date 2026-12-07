import { useState, type FormEvent } from 'react';
import {
    listarUsuarios,
    crearUsuario,
    actualizarUsuario,
    borrarUsuario,
    type NuevoUsuario,
} from '../../api/usuarios';
import type { Rol, Usuario } from '../../api/auth';
import { listarEquipos } from '../../api/equipos';
import { useLista } from './useLista';
import { useAuth } from '../auth/AuthContext';
import { Campo, AccionesFormulario } from './Campo';

const ROLES: { id: Rol; eti: string; ayuda: string }[] = [
    { id: 'usuario', eti: 'Usuario', ayuda: 'Solo consulta.' },
    { id: 'equipo', eti: 'Equipo', ayuda: 'Captura los partidos de su propio equipo.' },
    { id: 'admin', eti: 'Admin', ayuda: 'Administra equipos, torneos y partidos.' },
    { id: 'super_admin', eti: 'Super admin', ayuda: 'Todo, más la gestión de cuentas.' },
];

const VACIO: NuevoUsuario = { email: '', contrasena: '', rol: 'usuario', alcance: null };

export function PaginaUsuariosAdmin() {
    const { datos: usuarios, cargando, error, recargar } = useLista(listarUsuarios);
    const { datos: equipos } = useLista(listarEquipos);
    const { usuario: yo } = useAuth();

    const [form, setForm] = useState<NuevoUsuario | null>(null);
    const [editando, setEditando] = useState<Usuario | null>(null);
    const [guardando, setGuardando] = useState(false);
    const [fallo, setFallo] = useState<string | null>(null);

    const nombreEquipo = (id: string | null) =>
        id ? (equipos.find((e) => e.id === id)?.nombre ?? id) : '—';

    async function guardar(ev: FormEvent) {
        ev.preventDefault();
        if (!form) return;
        setGuardando(true);
        setFallo(null);
        try {
            // El alcance solo viaja en el rol que lo usa; en los demás
            // tiene que ir en null o el dominio lo rechaza.
            const alcance = form.rol === 'equipo' ? form.alcance || null : null;
            if (editando) {
                await actualizarUsuario(editando.id, {
                    rol: form.rol,
                    alcance,
                    ...(form.contrasena ? { contrasena: form.contrasena } : {}),
                });
            } else {
                await crearUsuario({ ...form, alcance });
            }
            setForm(null);
            setEditando(null);
            await recargar();
        } catch (e) {
            setFallo((e as Error).message);
        } finally {
            setGuardando(false);
        }
    }

    async function borrar(u: Usuario) {
        if (!confirm(`¿Borrar la cuenta ${u.email}? No se puede deshacer.`)) return;
        setFallo(null);
        try {
            await borrarUsuario(u.id);
            await recargar();
        } catch (e) {
            setFallo((e as Error).message);
        }
    }

    const set = (cambio: Partial<NuevoUsuario>) => setForm((f) => (f ? { ...f, ...cambio } : f));

    return (
        <>
            <section className="panel">
                <div className="panel-cab">
                    <h2>Cuentas ({usuarios.length})</h2>
                    {!form && (
                        <button
                            type="button"
                            className="boton boton-primario"
                            onClick={() => {
                                setEditando(null);
                                setFallo(null);
                                setForm(VACIO);
                            }}
                        >
                            ＋ Nueva cuenta
                        </button>
                    )}
                </div>

                {cargando && <p>Cargando...</p>}
                {error && <p className="error">{error}</p>}
                {fallo && !form && <p className="error">{fallo}</p>}

                {!cargando && (
                    <div className="tabla-envoltura">
                        <table className="tabla">
                            <thead>
                                <tr>
                                    <th className="izq">Correo</th>
                                    <th>Rol</th>
                                    <th className="izq">Equipo</th>
                                    <th />
                                </tr>
                            </thead>
                            <tbody>
                                {usuarios.map((u) => {
                                    const soyYo = u.id === yo?.id;
                                    return (
                                        <tr key={u.id}>
                                            <td className="izq">
                                                {u.email}
                                                {soyYo && <span className="badge">vos</span>}
                                            </td>
                                            <td>{u.rol}</td>
                                            <td className="izq">{nombreEquipo(u.alcance)}</td>
                                            <td>
                                                {/* Nadie se puede tocar a sí mismo: es lo
                                                    que evita quedarse afuera. */}
                                                <button
                                                    type="button"
                                                    className="boton boton-mini"
                                                    disabled={soyYo}
                                                    onClick={() => {
                                                        setEditando(u);
                                                        setFallo(null);
                                                        setForm({
                                                            email: u.email,
                                                            contrasena: '',
                                                            rol: u.rol,
                                                            alcance: u.alcance,
                                                        });
                                                    }}
                                                >
                                                    Editar
                                                </button>{' '}
                                                <button
                                                    type="button"
                                                    className="boton boton-mini boton-peligro"
                                                    disabled={soyYo}
                                                    onClick={() => borrar(u)}
                                                >
                                                    Borrar
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {form && (
                <section className="panel">
                    <h2>{editando ? `Editar ${editando.email}` : 'Nueva cuenta'}</h2>
                    <form onSubmit={guardar} className="form-jugador">
                        <Campo etiqueta="Correo">
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => set({ email: e.target.value })}
                                disabled={editando !== null}
                                required
                            />
                        </Campo>
                        <Campo
                            etiqueta={editando ? 'Nueva contraseña (opcional)' : 'Contraseña'}
                        >
                            <input
                                type="password"
                                value={form.contrasena}
                                onChange={(e) => set({ contrasena: e.target.value })}
                                minLength={8}
                                required={editando === null}
                            />
                        </Campo>
                        <Campo etiqueta="Rol">
                            <select
                                value={form.rol}
                                onChange={(e) => set({ rol: e.target.value as Rol })}
                            >
                                {ROLES.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        {r.eti}
                                    </option>
                                ))}
                            </select>
                        </Campo>
                        {form.rol === 'equipo' && (
                            <Campo etiqueta="Equipo">
                                <select
                                    value={form.alcance ?? ''}
                                    onChange={(e) => set({ alcance: e.target.value })}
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
                        )}
                        <div className="c2">
                            <p className="nota">
                                {ROLES.find((r) => r.id === form.rol)?.ayuda}
                            </p>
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
