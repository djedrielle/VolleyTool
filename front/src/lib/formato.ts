import type { SetPartido } from '../api/captura';

// Formato y derivaciones de presentación compartidas. Viven fuera de
// components/ para que los componentes exporten solo componentes (es lo
// que pide el refresco en caliente de Vite).

export const fFecha = (iso: string) =>
    new Date(iso).toLocaleDateString('es-CR', { day: '2-digit', month: 'short' });

export const fHora = (iso: string) =>
    new Date(iso).toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' });

// Cuántos sets ganó cada lado. El marcador del set se guarda por
// condición (casa/visita), así que ya viene en el orden del partido.
// Solo cuentan los cerrados: uno en curso todavía puede cambiar de dueño.
export function setsGanados(sets: SetPartido[]): [number, number] {
    const cerrados = sets.filter((s) => s.cerrado);
    return [
        cerrados.filter((s) => s.puntosCasa > s.puntosVisita).length,
        cerrados.filter((s) => s.puntosVisita > s.puntosCasa).length,
    ];
}
