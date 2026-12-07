import { useState } from 'react';
import { useComparativa } from './useComparativa';
import { useEquiposDelTorneo } from '../equipos/useEquiposDelTorneo';
import { useTorneoId } from '../torneos/rutas';
import { FilaComparada } from '../../components/FilaComparada';
import { BarrasRotacion } from '../../components/BarrasRotacion';
import {
    pct,
    eficienciaAtaque,
    saquesExitosos,
    recepcionPerfecta,
} from '../metricas/calculos';

// Análisis de rivales: el mismo set de métricas para dos equipos, lado a
// lado. Es lo que un cuerpo técnico mira antes de un partido.
export function PaginaScouting() {
    // El torneo lo fija la ruta, así que acá solo se escogen los dos
    // equipos, y solo entre los que compiten en él.
    const torneoId = useTorneoId();
    const { equipos } = useEquiposDelTorneo(torneoId);
    const [equipoA, setEquipoA] = useState('');
    const [equipoB, setEquipoB] = useState('');

    const { a, b, cargando, error } = useComparativa(equipoA, equipoB, torneoId);

    const fichaDe = (id: string) => equipos.find((e) => e.id === id);
    const nombreDe = (id: string) => fichaDe(id)?.nombre ?? id;
    const colorA = fichaDe(equipoA)?.color ?? '#3b82f6';
    const colorB = fichaDe(equipoB)?.color ?? '#ef4456';

    const listos = a?.resumen && b?.resumen;

    return (
        <>
            <section className="panel">
                <h2>Análisis de rivales</h2>
                <p>Compará el rendimiento de dos equipos de este torneo.</p>
                <div className="scouting-selects">
                    <label className="campo">
                        <span>Equipo A</span>
                        <select value={equipoA} onChange={(e) => setEquipoA(e.target.value)}>
                            <option value="">— escoger —</option>
                            {equipos.map((e) => (
                                <option key={e.id} value={e.id}>
                                    {e.nombre}
                                </option>
                            ))}
                        </select>
                    </label>
                    <span className="vs">vs</span>
                    <label className="campo">
                        <span>Equipo B</span>
                        <select value={equipoB} onChange={(e) => setEquipoB(e.target.value)}>
                            <option value="">— escoger —</option>
                            {equipos
                                .filter((e) => e.id !== equipoA)
                                .map((e) => (
                                    <option key={e.id} value={e.id}>
                                        {e.nombre}
                                    </option>
                                ))}
                        </select>
                    </label>
                </div>
            </section>

            {cargando && <p>Cargando la comparativa...</p>}
            {error && <p>Error: {error}</p>}

            {!cargando && (equipoA || equipoB) && !listos && (
                <section className="panel">
                    <p className="vacio">
                        {!equipoA || !equipoB
                            ? 'Escogé los dos equipos para comparar.'
                            : 'Alguno de los dos equipos no tiene partidos capturados en este torneo.'}
                    </p>
                </section>
            )}

            {listos && (
                <>
                    <section className="panel">
                        <h2>Cara a cara</h2>
                        <div className="cmp-cab">
                            <span>{nombreDe(equipoA)}</span>
                            <span>{nombreDe(equipoB)}</span>
                        </div>
                        <FilaComparada
                            etiqueta="Partidos capturados"
                            a={a!.resumen!.partidos}
                            b={b!.resumen!.partidos}
                            colorA={colorA}
                            colorB={colorB}
                        />
                        <FilaComparada
                            etiqueta="Ataques en punto"
                            a={pct(a!.resumen!.ataquesPuntoDirecto, a!.resumen!.ataquesTotales)}
                            b={pct(b!.resumen!.ataquesPuntoDirecto, b!.resumen!.ataquesTotales)}
                            colorA={colorA}
                            colorB={colorB}
                            esPct
                        />
                        <FilaComparada
                            etiqueta="Eficiencia de ataque"
                            a={eficienciaAtaque(a!.resumen!)}
                            b={eficienciaAtaque(b!.resumen!)}
                            colorA={colorA}
                            colorB={colorB}
                            esPct
                        />
                        <FilaComparada
                            etiqueta="Aces"
                            a={a!.resumen!.aces}
                            b={b!.resumen!.aces}
                            colorA={colorA}
                            colorB={colorB}
                        />
                        <FilaComparada
                            etiqueta="Saques exitosos"
                            a={saquesExitosos(a!.resumen!)}
                            b={saquesExitosos(b!.resumen!)}
                            colorA={colorA}
                            colorB={colorB}
                            esPct
                        />
                        <FilaComparada
                            etiqueta="Puntos de bloqueo"
                            a={a!.resumen!.bloqueosPuntoDirecto}
                            b={b!.resumen!.bloqueosPuntoDirecto}
                            colorA={colorA}
                            colorB={colorB}
                        />
                        <FilaComparada
                            etiqueta="Recepción perfecta"
                            a={recepcionPerfecta(a!.resumen!)}
                            b={recepcionPerfecta(b!.resumen!)}
                            colorA={colorA}
                            colorB={colorB}
                            esPct
                        />
                    </section>

                    <div className="grid-2">
                        <section className="panel">
                            <h2>{nombreDe(equipoA)} · Ataque por rotación</h2>
                            <BarrasRotacion filas={a!.rotaciones} color={colorA} />
                        </section>
                        <section className="panel">
                            <h2>{nombreDe(equipoB)} · Ataque por rotación</h2>
                            <BarrasRotacion filas={b!.rotaciones} color={colorB} />
                        </section>
                    </div>
                    <p className="nota">
                        Las rotaciones flojas del rival son por donde conviene presionar el saque.
                    </p>
                </>
            )}
        </>
    );
}
