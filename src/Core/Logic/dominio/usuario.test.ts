import { describe, it, expect } from 'vitest';
import { validarNuevoUsuario, validarRolYAlcance } from './usuario.js';

describe('validarRolYAlcance', () => {
  it('exige equipo a quien tiene rol de equipo', () => {
    expect(validarRolYAlcance('equipo', null)).toContain(
      'Un usuario de equipo necesita el equipo al que pertenece.',
    );
    expect(validarRolYAlcance('equipo', 'e1')).toEqual([]);
  });

  it('no deja alcance en los roles que no lo usan', () => {
    expect(validarRolYAlcance('admin', 'e1')).toContain('Solo un usuario de equipo lleva alcance.');
    expect(validarRolYAlcance('usuario', null)).toEqual([]);
    expect(validarRolYAlcance('super_admin', null)).toEqual([]);
  });

  it('rechaza un rol inventado', () => {
    expect(validarRolYAlcance('capturador' as never, null)).toEqual(['El rol no es válido.']);
  });
});

describe('validarNuevoUsuario', () => {
  it('acepta una cuenta de equipo bien formada', () => {
    expect(
      validarNuevoUsuario({
        email: 'dt@club.cr',
        contrasena: 'clave1234',
        rol: 'equipo',
        alcance: 'e1',
      }),
    ).toEqual([]);
  });

  it('junta todos los problemas de una vez', () => {
    const errores = validarNuevoUsuario({ email: 'malo', contrasena: '123', rol: 'equipo' });
    expect(errores).toHaveLength(3);
  });
});
