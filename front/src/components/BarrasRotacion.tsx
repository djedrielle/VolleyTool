import type { TotalesRotacion } from '../api/metricas';

// Efectividad de ataque por rotación: el diferenciador del producto.
// Una columna por rotación, siempre las 6, para que una rotación floja
// salte a la vista.
export function BarrasRotacion({
    filas,
    color,
}: {
    filas: TotalesRotacion[];
    color: string;
}) {
    if (filas.every((f) => f.ataques === 0)) {
        return <p className="vacio">Todavía no hay ataques registrados por rotación.</p>;
    }

    return (
        <div className="rot-grid">
            {[...filas]
                .sort((a, b) => a.rotacion - b.rotacion)
                .map((f) => {
                    const ef = f.ataques ? Math.round((f.puntosDirectos / f.ataques) * 100) : 0;
                    return (
                        <div
                            key={f.rotacion}
                            className="rot-col"
                            title={`R${f.rotacion}: ${f.puntosDirectos} puntos en ${f.ataques} ataques`}
                        >
                            <div className="rot-ef">{ef}%</div>
                            <div className="rot-barra">
                                {/* El 4% mínimo deja ver la columna aunque la
                                    efectividad sea cero. */}
                                <span style={{ height: `${Math.max(4, ef)}%`, background: color }} />
                            </div>
                            <div className="rot-eti">R{f.rotacion}</div>
                        </div>
                    );
                })}
        </div>
    );
}
