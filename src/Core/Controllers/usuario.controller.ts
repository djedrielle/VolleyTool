import type { FastifyInstance } from 'fastify';
import type { IdentidadService } from '../Logic/identidad/identidad.service.js';
import type { NuevoUsuario, CambiosUsuario } from '../Logic/dominio/usuario.js';
import { requireRole } from '../../shared/http/auth.js';

// Gestión de cuentas: es lo que define al super_admin. Ninguna de estas
// rutas devuelve jamás el hash de la contraseña.
export function usuarioRoutes(service: IdentidadService) {
  return async function (app: FastifyInstance): Promise<void> {
    app.get('/', { preHandler: requireRole('super_admin') }, async () => service.listar());

    app.get<{ Params: { id: string } }>(
      '/:id',
      { preHandler: requireRole('super_admin') },
      async (req) => service.obtener(req.params.id),
    );

    app.post<{ Body: NuevoUsuario }>(
      '/',
      { preHandler: requireRole('super_admin') },
      async (req, reply) => reply.code(201).send(await service.crear(req.body)),
    );

    // Un super_admin no puede tocarse a sí mismo: si pudiera degradarse
    // o borrarse siendo el único, quedaría la plataforma sin nadie que
    // administre cuentas y no habría arreglo desde la aplicación.
    app.patch<{ Params: { id: string }; Body: CambiosUsuario }>(
      '/:id',
      { preHandler: requireRole('super_admin') },
      async (req, reply) => {
        if (req.params.id === req.usuario!.id)
          return reply
            .code(403)
            .send({ error: 'No podés cambiar tu propio rol; pedíselo a otro super_admin.' });
        return service.actualizar(req.params.id, req.body);
      },
    );

    app.delete<{ Params: { id: string } }>(
      '/:id',
      { preHandler: requireRole('super_admin') },
      async (req, reply) => {
        if (req.params.id === req.usuario!.id)
          return reply.code(403).send({ error: 'No podés borrar tu propia cuenta.' });
        await service.borrar(req.params.id);
        return reply.code(204).send();
      },
    );
  };
}
