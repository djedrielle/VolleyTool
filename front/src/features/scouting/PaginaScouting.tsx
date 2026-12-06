import { useState, useEffect } from 'react';
import { useComparativa } from './useComparativa';
import { useEquipos } from '../equipos/useEquipos';
import { useTorneos } from '../torneos/useTorneos';
import { torneoVigente } from '../torneos/vigente';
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
    const { equipos } = useEquipos();
    const { torneos } = useTorneos();
    const [torneoId, setTorneoId] = useState('');
    const [equipoA, setEquipoA] = useState('');
    const [equipoB, setEquipoB] = useState('');

    // Arranca en el torneo que esté corriendo, que es el que casi
    // siempre interesa.
    useEffect(() => {
        if (!torneoId && torneos.length) setTorneoId(torneoVigente(torneos)?.id ?? '');
    }, [torneos, torneoId]);

    const { a, b, cargando, error } = useComparativa(equipoA, equipoB, torneoId);

    const fichaDe = (id: string) => equipos.find((e) => e.id === id);
    const nombreDe = (id: string) => fichaDe(id)?.nombre ?? id;
    const colorA = fichaDe(equipoA)?.color ?? '#3b82f6';
    const colorB = fichaDe(equipoB)?.color ?? '#ef4456';

    const listos = a?.resumen && b?.resumen;

    return (
        <main>
            <section className="panel">
                <h1>Análisis de rivales</h1>
                <p>Compará el rendimiento de dos equipos en un mismo torneo.</p>
                <div className="scouting-selects">
                    <label className="campo">
                        <span>Torneo</span>
                        <select value={torneoId} onChange={(e) => setTorneoId(e.target.value)}>
                            {torneos.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.nombre} · {t.temporada}
                                </option>
                            ))}
                        </select>
                    </label>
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
        </main>
    );
}
