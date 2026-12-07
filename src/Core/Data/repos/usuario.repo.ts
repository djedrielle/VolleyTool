import { eq, asc } from 'drizzle-orm';
import { db as dbCompartida } from '../../../shared/db/client.js';
import { usuario } from '../schema/usuario.js';
import type { Usuario } from '../../Logic/dominio/usuario.js';
import type { UsuarioRepo, UsuarioConHash } from '../../Logic/identidad/identidad.service.js';
import type { Rol } from '../../Logic/identidad/roles.js';

function aDominio(fila: typeof usuario.$inferSelect): Usuario {
  return {
    id: fila.id,
    email: fila.email,
    rol: fila.rol,
    alcance: fila.alcance,
    creadoEn: fila.creadoEn,
  };
}

export class DrizzleUsuarioRepo implements UsuarioRepo {
  constructor(private readonly db = dbCompartida) {}

  async crear(datos: {
    email: string;
    hashContrasena: string;
    rol: Rol;
    alcance: string | null;
  }): Promise<Usuario> {
    const [fila] = await this.db.insert(usuario).values(datos).returning();
    return aDominio(fila!);
  }

  async buscarPorEmail(email: string): Promise<UsuarioConHash | null> {
    const [fila] = await this.db.select().from(usuario).where(eq(usuario.email, email));
    if (!fila) return null;
    return { ...aDominio(fila), hashContrasena: fila.hashContrasena };
  }

  async obtener(id: string): Promise<Usuario | null> {
    const [fila] = await this.db.select().from(usuario).where(eq(usuario.id, id));
    return fila ? aDominio(fila) : null;
  }

  async listar(): Promise<Usuario[]> {
    const filas = await this.db.select().from(usuario).orderBy(asc(usuario.email));
    return filas.map(aDominio);
  }

  async actualizar(
    id: string,
    cambios: { rol?: Rol; alcance?: string | null; hashContrasena?: string },
  ): Promise<Usuario | null> {
    const [fila] = await this.db
      .update(usuario)
      .set(cambios)
      .where(eq(usuario.id, id))
      .returning();
    return fila ? aDominio(fila) : null;
  }

  async borrar(id: string): Promise<boolean> {
    const borradas = await this.db.delete(usuario).where(eq(usuario.id, id)).returning();
    return borradas.length > 0;
  }
}
