import type { Torneo } from '../../api/torneos';

// Cuál torneo mostrar por defecto: el que esté corriendo hoy y, si
// ninguno lo está, el más reciente por temporada. Así la plataforma
// nunca se ve vacía entre torneo y torneo.
export function torneoVigente(torneos: Torneo[]): Torneo | null {
    const hoy = new Date().toISOString().slice(0, 10);
    const activo = torneos.find(
        (t) => t.fechaInicio && t.fechaFin && t.fechaInicio <= hoy && hoy <= t.fechaFin,
    );
    if (activo) return activo;
    return [...torneos].sort((a, b) => b.temporada - a.temporada)[0] ?? null;
}
