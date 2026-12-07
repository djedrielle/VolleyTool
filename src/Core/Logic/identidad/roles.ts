// Roles del sistema. La AUTORIZACIÓN (qué puede cada rol) es lógica de
// dominio y vive acá, en Core. La AUTENTICACIÓN (probar quién sos) se
// delega al proveedor externo (Supabase u otro) y se conecta en
// shared/http/auth.ts.
//
// El ROL dice QUÉ puede hacer alguien. El ALCANCE (en la tabla usuario)
// dice SOBRE QUÉ: para el rol `equipo` es el id del equipo al que está
// limitado. Son dos ejes distintos y hacen falta los dos — "capturar"
// es un rol, "capturar lo de mi equipo" es rol + alcance.

export type Rol = 'usuario' | 'equipo' | 'admin' | 'super_admin';

export const ROLES: readonly Rol[] = ['usuario', 'equipo', 'admin', 'super_admin'];
