import { describe, it, expect } from 'vitest';
import {
  IdentidadService,
  type UsuarioRepo,
  type UsuarioConHash,
} from './identidad.service.js';
import { verificarToken } from '../../../shared/http/jwt.js';
import type { Rol } from './roles.js';

class RepoFalso implements UsuarioRepo {
  datos: UsuarioConHash[] = [];
  async crear(d: { email: string; hashContrasena: string; rol: Rol; alcance: string | null }) {
    const u: UsuarioConHash = {
      id: String(this.datos.length + 1),
      email: d.email,
      rol: d.rol,
      alcance: d.alcance,
      creadoEn: new Date(),
      hashContrasena: d.hashContrasena,
    };
    this.datos.push(u);
    const { hashContrasena: _omit, ...pub } = u;
    return pub;
  }
  async buscarPorEmail(email: string) {
    return this.datos.find((u) => u.email === email) ?? null;
  }
  async obtener(id: string) {
    const u = this.datos.find((x) => x.id === id);
    if (!u) return null;
    const { hashContrasena: _omit, ...pub } = u;
    return pub;
  }
  async listar() {
    return this.datos.map(({ hashContrasena: _omit, ...pub }) => pub);
  }
  async actualizar(
    id: string,
    cambios: { rol?: Rol; alcance?: string | null; hashContrasena?: string },
  ) {
    const u = this.datos.find((x) => x.id === id);
    if (!u) return null;
    Object.assign(u, cambios);
    const { hashContrasena: _omit, ...pub } = u;
    return pub;
  }
  async borrar(id: string) {
    const antes = this.datos.length;
    this.datos = this.datos.filter((x) => x.id !== id);
    return this.datos.length < antes;
  }
}

describe('IdentidadService', () => {
  it('crea un usuario y permite loguear con la clave correcta', async () => {
    const svc = new IdentidadService(new RepoFalso());
    await svc.crear({ email: 'a@b.cr', contrasena: 'clave1234', rol: 'admin' });
    const { token, usuario } = await svc.login('a@b.cr', 'clave1234');
    expect(usuario.rol).toBe('admin');
    expect((await verificarToken(token)).sub).toBe(usuario.id);
  });

  it('rechaza la clave incorrecta', async () => {
    const svc = new IdentidadService(new RepoFalso());
    await svc.crear({ email: 'a@b.cr', contrasena: 'clave1234' });
    await expect(svc.login('a@b.cr', 'mala')).rejects.toThrow();
  });

  it('rechaza un correo que no existe (mismo error)', async () => {
    const svc = new IdentidadService(new RepoFalso());
    await expect(svc.login('nadie@b.cr', 'clave1234')).rejects.toThrow();
  });

  it('normaliza el email a minúsculas al crear y loguear', async () => {
    const svc = new IdentidadService(new RepoFalso());
    await svc.crear({ email: 'A@B.CR', contrasena: 'clave1234' });
    const { usuario } = await svc.login('a@b.cr', 'clave1234');
    expect(usuario.email).toBe('a@b.cr');
  });

  it('valida el correo y la longitud de la contraseña', async () => {
    const svc = new IdentidadService(new RepoFalso());
    await expect(svc.crear({ email: 'noesmail', contrasena: 'corta' })).rejects.toThrow();
  });
});
