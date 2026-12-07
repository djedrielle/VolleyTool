import { ROLES, type Rol } from '../identidad/roles.js';

// El usuario tal como se lee: SIN el hash de la contraseña, que nunca
// sale del backend.
export interface Usuario {
  id: string;
  email: string;
  rol: Rol;
  alcance: string | null;
  creadoEn: Date;
}

// Datos para crear un usuario. La contraseña llega en claro y se hashea
// antes de guardar; jamás se persiste ni se devuelve en claro.
export interface NuevoUsuario {
  email: string;
  contrasena: string;
  rol?: Rol;
  alcance?: string | null;
}

export function validarNuevoUsuario(u: NuevoUsuario): string[] {
  const errores: string[] = [];
  if (!u.email?.includes('@')) errores.push('El correo no es válido.');
  if (!u.contrasena || u.contrasena.length < 8)
    errores.push('La contraseña debe tener al menos 8 caracteres.');
  errores.push(...validarRolYAlcance(u.rol, u.alcance));
  return errores;
}

// El rol `equipo` no existe sin un equipo: sin alcance no podría
// capturar nada, así que la cuenta nacería inútil. Al revés también
// molesta: un alcance en un rol que no lo usa confunde a quien lo lea.
export function validarRolYAlcance(rol?: Rol | null, alcance?: string | null): string[] {
  const errores: string[] = [];
  if (rol != null && !ROLES.includes(rol)) {
    errores.push('El rol no es válido.');
    return errores;
  }
  if (rol === 'equipo' && !alcance)
    errores.push('Un usuario de equipo necesita el equipo al que pertenece.');
  if (rol != null && rol !== 'equipo' && alcance)
    errores.push('Solo un usuario de equipo lleva alcance.');
  return errores;
}

// Lo que se puede cambiar de una cuenta ya creada.
export interface CambiosUsuario {
  rol?: Rol;
  alcance?: string | null;
  contrasena?: string;
}
