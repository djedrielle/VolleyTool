import type { Contadores } from '../../api/metricas';
import type { EjesRadar } from '../../components/Radar';

// Derivaciones sobre los contadores. El backend guarda conteos crudos a
// propósito (son los que no se discuten); los porcentajes se calculan
// acá, donde se muestran, y así cambiar una fórmula no obliga a
// reproyectar la base.

export function pct(n: number, d: number): number {
    return d ? Math.round((n / d) * 100) : 0;
}

// La eficiencia de ataque del voleibol: puntos menos errores sobre el
// total de intentos. Puede dar negativo, y eso es información.
export function eficienciaAtaque(c: Contadores): number {
    return pct(c.ataquesPuntoDirecto - c.ataquesErrados, c.ataquesTotales);
}

export function efectividadAtaque(c: Contadores): number {
    return pct(c.ataquesPuntoDirecto, c.ataquesTotales);
}

export function saquesExitosos(c: Contadores): number {
    return pct(c.saquesTotales - c.saquesErrados, c.saquesTotales);
}

export function recepcionPerfecta(c: Contadores): number {
    return pct(c.recepcionesPerfectas, c.recepcionesTotales);
}

// Las cinco habilidades del radar, cada una como su tasa de acierto de
// 0 a 100. OJO: las escalas NO son comparables entre ejes — un 45% de
// ataque es excelente y un 90% de saque es apenas normal. El radar
// sirve para ver la FORMA del perfil (en qué se apoya un jugador), no
// para comparar un eje contra otro.
export function perfilRadar(c: Contadores): EjesRadar {
    return {
        Saque: saquesExitosos(c),
        Ataque: efectividadAtaque(c),
        Bloqueo: pct(c.bloqueosPuntoDirecto, c.bloqueosTotales),
        'Recepción': recepcionPerfecta(c),
        Defensa: pct(c.defensasExitosas, c.defensasTotales),
    };
}

// Si el jugador no tiene ni un intento registrado, el radar saldría
// todo en cero y engañaría: mejor no dibujarlo.
export function hayDatos(c: Contadores): boolean {
    return (
        c.ataquesTotales + c.saquesTotales + c.bloqueosTotales + c.recepcionesTotales + c.defensasTotales > 0
    );
}

export function edad(fechaNacimiento: string): number {
    const nacio = new Date(fechaNacimiento);
    const hoy = new Date();
    let anios = hoy.getFullYear() - nacio.getFullYear();
    const mes = hoy.getMonth() - nacio.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacio.getDate())) anios--;
    return anios;
}

// "1 partido" / "2 partidos". Chiquito, pero es la diferencia entre
// una pantalla cuidada y una que se lee como un volcado de datos.
export function plural(n: number, singular: string, plural: string): string {
    return `${n} ${n === 1 ? singular : plural}`;
}
