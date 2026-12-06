// Radar de habilidades: un polígono sobre N ejes, cada eje de 0 a 100.
// Se dibuja a mano en SVG porque es una figura chica y una librería de
// gráficos pesaría más que esto.

const W = 360;
const H = 290;
const CX = W / 2;
const CY = H / 2 + 6;
const R = 82;

export type EjesRadar = Record<string, number>;

export function Radar({ ejes, color }: { ejes: EjesRadar; color: string }) {
    const nombres = Object.keys(ejes);
    const valores = Object.values(ejes);
    const n = nombres.length;

    // El eje i sale del centro con un giro de 360/n, arrancando arriba.
    // `frac` es qué tan lejos del centro: 1 es el borde.
    const punto = (i: number, frac: number): [number, number] => {
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        return [CX + Math.cos(ang) * R * frac, CY + Math.sin(ang) * R * frac];
    };

    const puntos = (frac: number) =>
        nombres.map((_, i) => punto(i, frac).join(',')).join(' ');

    return (
        <svg viewBox={`0 0 ${W} ${H}`} className="radar" role="img" aria-label="Radar de habilidades">
            {[0.25, 0.5, 0.75, 1].map((f) => (
                <polygon key={f} points={puntos(f)} className="radar-anillo" />
            ))}
            {nombres.map((nombre, i) => {
                const [x, y] = punto(i, 1);
                return <line key={nombre} x1={CX} y1={CY} x2={x} y2={y} className="radar-eje" />;
            })}
            <polygon
                points={valores.map((v, i) => punto(i, v / 100).join(',')).join(' ')}
                fill={`${color}33`}
                stroke={color}
                strokeWidth={2}
            />
            {valores.map((v, i) => {
                const [x, y] = punto(i, v / 100);
                return <circle key={nombres[i]} cx={x} cy={y} r={3.5} fill={color} />;
            })}
            {nombres.map((nombre, i) => {
                const [x, y] = punto(i, 1.25);
                // Cerca del eje vertical la etiqueta se centra; a los
                // lados se ancla hacia afuera para que no pise la figura.
                const anchor = Math.abs(x - CX) < 8 ? 'middle' : x > CX ? 'start' : 'end';
                return (
                    <text key={nombre} x={x} y={y + 4} textAnchor={anchor} className="radar-texto">
                        {nombre} <tspan className="radar-valor">{valores[i]}</tspan>
                    </text>
                );
            })}
        </svg>
    );
}
