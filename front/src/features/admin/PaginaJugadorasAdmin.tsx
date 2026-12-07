import { useState, type FormEvent } from 'react';
import {
    listarJugadores,
    crearJugador,
    actualizarJugador,
    type Jugador,
    type NuevoJugador,
} from '../../api/jugadores';
import {
    listarPlantillas,
    crearPlantilla,
    type NuevaPlantilla,
    type Posicion,
} from '../../api/plantillas';
import { listarEquipos } from '../../api/equipos';
import { listarTorneos } from '../../api/torneos';
import { useLista } from './useLista';
import { Campo, AccionesFormulario } from './Campo';
import { edad } from '../metricas/calculos';

const POSICIONES: Posicion[] = ['armador', 'opuesto', 'central', 'punta', 'libero'];

const FICHA_VACIA: NuevoJugador = {
    nombre: '',
    apellido1: '',
    apellido2: '',
    fechaNacimiento: '',
    nacionalidad: 'CRI',
    alturaCm: null,
};

// Dos cosas distintas que conviene ver juntas: la FICHA de la persona y
// su INSCRIPCIÓN en un equipo para un torneo. Sin inscripción no se
// puede alinear a nadie, que es el error más fácil de cometer.
export function PaginaJugadorasAdmin() {
    const { datos: jugadores, cargando, error, recargar } = useLista(listarJugadores);
    const { datos: plantillas, recargar: recargarPlantillas } = useLista(listarPlantillas);
    const { datos: equipos } = useLista(listarEquipos);
    const { datos: torneos } = useLista(listarTorneos);

    const [ficha, setFicha] = useState<NuevoJugador | null>(null);
    const [editandoId, setEditandoId] = useState<string | null>(null);
    const [inscripcion, setInscripcion] = useState<NuevaPlantilla | null>(null);
    const [guardando, setGuardando] = useState(false);
    const [fallo, setFallo] = useState<string | null>(null);

    const nombreCompleto = (j: Jugador) => `${j.nombre} ${j.apellido1}`;
    const inscripcionesDe = (jugadorId: string) =>
        plantillas.filter((p) => p.jugadorId === jugadorId);
    const nombreEquipo = (id: string) => equipos.find((e) => e.id === id)?.nombre ?? id;

    async function guardarFicha(ev: FormEvent) {
        ev.preventDefault();
        if (!ficha) return;
        setGuardando(true);
        setFallo(null);
        try {
            if (editandoId) await actualizarJugador(editandoId, ficha);
            else await crearJugador(ficha);
            setFicha(null);
            setEditandoId(null);
            await recargar();
        } catch (e) {
            setFallo((e as Error).message);
        } finally {
            setGuardando(false);
        }
    }

    async function guardarInscripcion(ev: FormEvent) {
        ev.preventDefault();
        if (!inscripcion) return;
        setGuardando(true);
        setFallo(null);
        try {
            await crearPlantilla(inscripcion);
            setInscripcion(null);
            await recargarPlantillas();
        } catch (e) {
            setFallo((e as Error).message);
        } finally {
            setGuardando(false);
        }
    }

    return (
        <>
            <section className="panel">
                <div className="panel-cab">
                    <h2>Jugadoras ({jugadores.length})</h2>
                    {!ficha && !inscripcion && (
                        <button
                            type="button"
                            className="boton boton-primario"
                            onClick={() => {
                                setEditandoId(null);
                                setFallo(null);
                                setFicha(FICHA_VACIA);
                            }}
                        >
                            ＋ Nueva jugadora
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
                                    <th>Edad</th>
                                    <th>Altura</th>
                                    <th className="izq">Inscripciones</th>
                                    <th />
                                </tr>
                            </thead>
                            <tbody>
                                {jugadores.map((j) => (
                                    <tr key={j.id}>
                                        <td className="izq">{nombreCompleto(j)}</td>
                                        <td>{edad(j.fechaNacimiento)}</td>
                                        <td>{j.alturaCm ? `${j.alturaCm} cm` : '—'}</td>
                                        <td className="izq">
                                            {inscripcionesDe(j.id).length === 0 ? (
                                                <span className="vacio">Sin inscribir</span>
                                            ) : (
                                                inscripcionesDe(j.id)
                                                    .map((p) => `#${p.numero} ${nombreEquipo(p.equipoId)}`)
                                                    .join(' · ')
                                            )}
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className="boton boton-mini"
                                                onClick={() => {
                                                    setEditandoId(j.id);
                                                    setFallo(null);
                                                    setFicha({
                                                        nombre: j.nombre,
                                                        apellido1: j.apellido1,
                                                        apellido2: j.apellido2 ?? '',
                                                        fechaNacimiento: j.fechaNacimiento,
                                                        nacionalidad: j.nacionalidad,
                                                        alturaCm: j.alturaCm,
                                                    });
                                                }}
                                            >
                                                Editar
                                            </button>{' '}
                                            <button
                                                type="button"
                                                className="boton boton-mini"
                                                onClick={() => {
                                                    setFicha(null);
                                                    setFallo(null);
                                                    setInscripcion({
                                                        jugadorId: j.id,
                                                        equipoId: equipos[0]?.id ?? '',
                                                        torneoId: torneos[0]?.id ?? '',
                                                        numero: 1,
                                                        posicion: 'punta',
                                                    });
                                                }}
                                            >
                                                Inscribir
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {ficha && (
                <section className="panel">
                    <h2>{editandoId ? 'Editar ficha' : 'Nueva jugadora'}</h2>
                    <form onSubmit={guardarFicha} className="form-jugador">
                        <Campo etiqueta="Nombre">
                            <input
                                value={ficha.nombre}
                                onChange={(e) => setFicha({ ...ficha, nombre: e.target.value })}
                                required
                            />
                        </Campo>
                        <Campo etiqueta="Primer apellido">
                            <input
                                value={ficha.apellido1}
                                onChange={(e) => setFicha({ ...ficha, apellido1: e.target.value })}
                                required
                            />
                        </Campo>
                        <Campo etiqueta="Segundo apellido">
                            <input
                                value={ficha.apellido2 ?? ''}
                                onChange={(e) => setFicha({ ...ficha, apellido2: e.target.value })}
                            />
                        </Campo>
                        <Campo etiqueta="Fecha de nacimiento">
                            <input
                                type="date"
                                value={ficha.fechaNacimiento}
                                onChange={(e) =>
                                    setFicha({ ...ficha, fechaNacimiento: e.target.value })
                                }
                                required
                            />
                        </Campo>
                        <Campo etiqueta="Nacionalidad">
                            <input
                                value={ficha.nacionalidad ?? ''}
                                onChange={(e) =>
                                    setFicha({ ...ficha, nacionalidad: e.target.value })
                                }
                            />
                        </Campo>
                        <Campo etiqueta="Altura (cm)">
                            <input
                                type="number"
                                value={ficha.alturaCm ?? ''}
                                onChange={(e) =>
                                    setFicha({
                                        ...ficha,
                                        alturaCm: e.target.value ? Number(e.target.value) : null,
                                    })
                                }
                            />
                        </Campo>
                        <div className="c2">
                            <AccionesFormulario
                                guardando={guardando}
                                error={fallo}
                                onCancelar={() => setFicha(null)}
                            />
                        </div>
                    </form>
                </section>
            )}

            {inscripcion && (
                <section className="panel">
                    <h2>Inscribir en un equipo</h2>
                    <p className="nota">
                        El número y la posición son de la inscripción, no de la persona: cambian de
                        un torneo a otro.
                    </p>
                    <form onSubmit={guardarInscripcion} className="form-jugador">
                        <Campo etiqueta="Equipo">
                            <select
                                value={inscripcion.equipoId}
                                onChange={(e) =>
                                    setInscripcion({ ...inscripcion, equipoId: e.target.value })
                                }
                                required
                            >
                                {equipos.map((e) => (
                                    <option key={e.id} value={e.id}>
                                        {e.nombre}
                                    </option>
                                ))}
                            </select>
                        </Campo>
                        <Campo etiqueta="Torneo">
                            <select
                                value={inscripcion.torneoId}
                                onChange={(e) =>
                                    setInscripcion({ ...inscripcion, torneoId: e.target.value })
                                }
                                required
                            >
                                {torneos.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.nombre} · {t.temporada}
                                    </option>
                                ))}
                            </select>
                        </Campo>
                        <Campo etiqueta="Número">
                            <input
                                type="number"
                                min={1}
                                max={99}
                                value={inscripcion.numero}
                                onChange={(e) =>
                                    setInscripcion({ ...inscripcion, numero: Number(e.target.value) })
                                }
                                required
                            />
                        </Campo>
                        <Campo etiqueta="Posición">
                            <select
                                value={inscripcion.posicion}
                                onChange={(e) =>
                                    setInscripcion({
                                        ...inscripcion,
                                        posicion: e.target.value as Posicion,
                                    })
                                }
                            >
                                {POSICIONES.map((p) => (
                                    <option key={p} value={p}>
                                        {p}
                                    </option>
                                ))}
                            </select>
                        </Campo>
                        <div className="c2">
                            <AccionesFormulario
                                guardando={guardando}
                                error={fallo}
                                onCancelar={() => setInscripcion(null)}
                                etiqueta="Inscribir"
                            />
                        </div>
                    </form>
                </section>
            )}
        </>
    );
}
