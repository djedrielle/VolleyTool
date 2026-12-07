import type { FastifyInstance } from 'fastify';
import type { PartidoService } from '../Logic/administracion/partido.service.js';
import type {
  NuevoPartido,
  CambiosPartido,
  FiltrosPartido,
} from '../Logic/dominio/partido.js';
import { requireRole } from '../../shared/http/auth.js';

export function partidoRoutes(service: PartidoService) {
  return async function (app: FastifyInstance): Promise<void> {
    // El calendario, acotable por torneo, equipo o estado.
    app.get<{ Querystring: FiltrosPartido }>('/', async (req) => service.listar(req.query));

    app.get<{ Params: { id: string } }>('/:id', async (req) =>
      service.obtener(req.params.id),
    );

    // Programa el partido con sus dos equipos de una sola vez.
    app.post<{ Body: NuevoPartido }>(
      '/',
      { preHandler: requireRole('admin', 'super_admin') },
      async (req, reply) => reply.code(201).send(await service.crear(req.body)),
    );

    app.patch<{ Params: { id: string }; Body: CambiosPartido }>(
      '/:id',
      { preHandler: requireRole('admin', 'super_admin') },
      async (req) => service.actualizar(req.params.id, req.body),
    );
  };
}
