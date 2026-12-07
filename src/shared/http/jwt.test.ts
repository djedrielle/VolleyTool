import { describe, it, expect } from 'vitest';
import { firmarToken, verificarToken } from './jwt.js';

describe('jwt', () => {
  it('firma y verifica, conservando las claims', async () => {
    const token = await firmarToken({ sub: 'u1', rol: 'super_admin', alcance: null });
    const claims = await verificarToken(token);
    expect(claims).toEqual({ sub: 'u1', rol: 'super_admin', alcance: null });
  });

  it('conserva el alcance', async () => {
    const token = await firmarToken({ sub: 'u2', rol: 'equipo', alcance: 'equipo-9' });
    expect((await verificarToken(token)).alcance).toBe('equipo-9');
  });

  it('rechaza un token basura', async () => {
    await expect(verificarToken('x.y.z')).rejects.toThrow();
  });
});
