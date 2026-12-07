import type { Rol } from './roles.js';

// Las reglas de autorización, puras y en un solo lugar. Los controllers
// las aplican; nadie las reescribe por su cuenta.

// Quien se identifica en una petición: su rol y, si está limitado a un
// equipo, cuál.
export interface Actor {
  rol: Rol;
  alcance: string | null;
}

// Administrar el catálogo: equipos, torneos, partidos, jugadores,
// plantillas y cuerpo técnico.
export function puedeAdministrar(rol: Rol): boolean {
  return rol === 'admin' || rol === 'super_admin';
}

// Lo irreversible y la gestión de cuentas quedan en una sola mano.
export function puedeBorrar(rol: Rol): boolean {
  return rol === 'super_admin';
}

export function puedeGestionarUsuarios(rol: Rol): boolean {
  return rol === 'super_admin';
}

// Capturar es de los equipos, y solo lo propio. El super_admin también
// puede, a propósito: si no, una captura mal hecha o una cuenta de
// equipo perdida dejarían el partido bloqueado sin salida.
export function puedeCapturarPara(actor: Actor, equipoId: string): boolean {
  if (actor.rol === 'super_admin') return true;
  if (actor.rol !== 'equipo') return false;
  // Un usuario `equipo` sin alcance no captura nada: sin equipo
  // asignado, "lo suyo" no existe. Se valida al crearlo, pero la regla
  // se repite acá porque es la que de verdad protege.
  return actor.alcance !== null && actor.alcance === equipoId;
}

// Para los endpoints de captura que no nombran un equipo (abrir set,
// deshacer, cerrar): basta con ser parte del partido.
export function puedeCapturarEnPartido(actor: Actor, equipos: string[]): boolean {
  return equipos.some((e) => puedeCapturarPara(actor, e));
}
