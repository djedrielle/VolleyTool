import { describe, it, expect } from 'vitest';
import {
  puedeAdministrar,
  puedeBorrar,
  puedeGestionarUsuarios,
  puedeCapturarPara,
  puedeCapturarEnPartido,
} from './permisos.js';
import { ROLES } from './roles.js';

describe('puedeAdministrar', () => {
  it('deja administrar al admin y al super_admin, a nadie más', () => {
    expect(ROLES.filter(puedeAdministrar)).toEqual(['admin', 'super_admin']);
  });
});

describe('lo irreversible y las cuentas', () => {
  it('solo el super_admin borra y gestiona usuarios', () => {
    expect(ROLES.filter(puedeBorrar)).toEqual(['super_admin']);
    expect(ROLES.filter(puedeGestionarUsuarios)).toEqual(['super_admin']);
  });
});

describe('puedeCapturarPara', () => {
  const equipo = { rol: 'equipo', alcance: 'e1' } as const;

  it('deja al equipo capturar lo suyo', () => {
    expect(puedeCapturarPara(equipo, 'e1')).toBe(true);
  });

  it('no lo deja capturar a nombre del rival', () => {
    expect(puedeCapturarPara(equipo, 'e2')).toBe(false);
  });

  // Es la regla que de verdad protege: sin equipo asignado, "lo suyo"
  // no existe, y dejarlo pasar abriría la captura a cualquier partido.
  it('no deja capturar a un usuario de equipo sin alcance', () => {
    expect(puedeCapturarPara({ rol: 'equipo', alcance: null }, 'e1')).toBe(false);
  });

  it('no deja capturar a un usuario normal ni a un admin', () => {
    expect(puedeCapturarPara({ rol: 'usuario', alcance: null }, 'e1')).toBe(false);
    expect(puedeCapturarPara({ rol: 'admin', alcance: null }, 'e1')).toBe(false);
  });

  // Salida de emergencia: si no, una captura mal hecha o una cuenta de
  // equipo perdida dejarían el partido bloqueado.
  it('deja capturar al super_admin en cualquier equipo', () => {
    expect(puedeCapturarPara({ rol: 'super_admin', alcance: null }, 'e1')).toBe(true);
    expect(puedeCapturarPara({ rol: 'super_admin', alcance: null }, 'e2')).toBe(true);
  });
});

describe('puedeCapturarEnPartido', () => {
  it('alcanza con ser uno de los dos que juegan', () => {
    expect(puedeCapturarEnPartido({ rol: 'equipo', alcance: 'e2' }, ['e1', 'e2'])).toBe(true);
  });

  it('un equipo ajeno al partido queda afuera', () => {
    expect(puedeCapturarEnPartido({ rol: 'equipo', alcance: 'e9' }, ['e1', 'e2'])).toBe(false);
  });
});
