import { describe, it, expect } from 'vitest';
import { firmarToken } from '../../shared/http/jwt.js';
import Fastify from 'fastify';
import { configurarApp } from '../../app.js';
import { equipoRoutes } from './equipo.controller.js';
import { EquipoService, type EquipoRepo } from '../Logic/administracion/equipo.service.js';
import type { Equipo, NuevoEquipo } from '../Logic/dominio/equipo.js';

class RepoFalso implements EquipoRepo {
  private datos: Equipo[] = [];
  async listar() {
    return [...this.datos];
  }
  async obtener(id: string) {
    return this.datos.find((e) => e.id === id) ?? null;
  }
  async crear(d: NuevoEquipo) {
    const e: Equipo = {
      id: String(this.datos.length + 1),
      creadoEn: new Date(),
      provincia: null,
      sede: null,
      color: null,
      fundado: null,
      ...d,
    };
    this.datos.push(e);
    return e;
  }
  async actualizar(id: string, cambios: Partial<NuevoEquipo>) {
    const e = this.datos.find((x) => x.id === id);
    if (!e) return null;
    Object.assign(e, cambios);
    return e;
  }
}

const TOKENS: Record<string, string> = {
  usuario: `Bearer ${await firmarToken({ sub: 'u1', rol: 'usuario', alcance: null })}`,
  equipo: `Bearer ${await firmarToken({ sub: 'u1', rol: 'equipo', alcance: 'eCasa' })}`,
  // Un equipo que NO juega el partido: sirve para probar el alcance.
  ajeno: `Bearer ${await firmarToken({ sub: 'u2', rol: 'equipo', alcance: 'eAjeno' })}`,
  admin: `Bearer ${await firmarToken({ sub: 'u3', rol: 'admin', alcance: null })}`,
  super_admin: `Bearer ${await firmarToken({ sub: 'u4', rol: 'super_admin', alcance: null })}`,
};
function bearer(rol: string): string {
  return TOKENS[rol]!;
}

async function appDePrueba() {
  const app = Fastify({ logger: false });
  configurarApp(app);
  await app.register(equipoRoutes(new EquipoService(new RepoFalso())), { prefix: '/equipos' });
  return app;
}

describe('equipo controller', () => {
  it('GET /equipos responde 200 y lista vacía', async () => {
    const app = await appDePrueba();
    const res = await app.inject({ method: 'GET', url: '/equipos' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([]);
    await app.close();
  });

  it('POST sin token → 401', async () => {
    const app = await appDePrueba();
    const res = await app.inject({
      method: 'POST',
      url: '/equipos',
      payload: { nombre: 'Volcanes', corto: 'VOL', categoria: 'femenino' },
    });
    expect(res.statusCode).toBe(401);
    await app.close();
  });

  it('POST con rol capturador → 403', async () => {
    const app = await appDePrueba();
    const res = await app.inject({
      method: 'POST',
      url: '/equipos',
      headers: { authorization: bearer('equipo') },
      payload: { nombre: 'Volcanes', corto: 'VOL', categoria: 'femenino' },
    });
    expect(res.statusCode).toBe(403);
    await app.close();
  });

  it('POST con rol administrador crea (201)', async () => {
    const app = await appDePrueba();
    const res = await app.inject({
      method: 'POST',
      url: '/equipos',
      headers: { authorization: bearer('admin') },
      payload: { nombre: 'Volcanes', corto: 'VOL', categoria: 'femenino' },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json<{ nombre: string }>().nombre).toBe('Volcanes');
    await app.close();
  });

  it('POST con datos inválidos → 400', async () => {
    const app = await appDePrueba();
    const res = await app.inject({
      method: 'POST',
      url: '/equipos',
      headers: { authorization: bearer('admin') },
      payload: { nombre: '', corto: 'A', categoria: 'femenino' },
    });
    expect(res.statusCode).toBe(400);
    await app.close();
  });
});
