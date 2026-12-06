// Una fila del cara a cara: el valor de cada equipo con su barra, y la
// etiqueta en medio. Las barras se escalan contra el mayor de los dos,
// así la diferencia se lee de un vistazo.
export function FilaComparada({
    etiqueta,
    a,
    b,
    colorA,
    colorB,
    esPct = false,
}: {
    etiqueta: string;
    a: number;
    b: number;
    colorA: string;
    colorB: string;
    esPct?: boolean;
}) {
    const max = Math.max(a, b, 1);
    const f = (v: number) => (esPct ? `${v}%` : v);

    return (
        <div className="cmp-fila">
            <div className="cmp-val">{f(a)}</div>
            <div className="cmp-barra cmp-izq">
                <span style={{ width: `${(a / max) * 100}%`, background: colorA }} />
            </div>
            <div className="cmp-eti">{etiqueta}</div>
            <div className="cmp-barra">
                <span style={{ width: `${(b / max) * 100}%`, background: colorB }} />
            </div>
            <div className="cmp-val">{f(b)}</div>
        </div>
    );
}
