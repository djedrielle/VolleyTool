import { useParams } from 'react-router';

// Toda la navegación cuelga del torneo: dentro de él, cada pantalla
// sabe de qué temporada está hablando sin tener que adivinarlo. Armar
// las URLs en un solo lugar evita que ese prefijo se escriba a mano en
// veinte componentes.
export function rutasDe(torneoId: string) {
    const base = `/torneos/${torneoId}`;
    return {
        base,
        posiciones: base,
        equipos: `${base}/equipos`,
        equipo: (equipoId: string) => `${base}/equipos/${equipoId}`,
        equipoTab: (equipoId: string, tab: string) => `${base}/equipos/${equipoId}/${tab}`,
        historico: (equipoId: string) => `${base}/equipos/${equipoId}/historico`,
        jugador: (jugadorId: string) => `${base}/jugadores/${jugadorId}`,
        partidos: `${base}/partidos`,
        partido: (partidoId: string) => `${base}/partidos/${partidoId}`,
        tops: `${base}/tops`,
        top: (categoria: string) => `${base}/tops/${categoria}`,
        scouting: `${base}/scouting`,
        captura: `${base}/captura`,
        capturaPartido: (partidoId: string) => `${base}/captura/${partidoId}`,
    };
}

// El torneo en el que estamos parados, leído de la URL. Solo tiene
// sentido dentro de LayoutTorneo.
export function useTorneoId(): string {
    const { torneoId } = useParams();
    return torneoId!;
}

export function useRutas() {
    return rutasDe(useTorneoId());
}
