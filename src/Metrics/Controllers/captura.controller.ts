import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { CapturaService } from '../Logic/captura/captura.service.js';
import type { AccionEntrante } from '../Logic/dominio/accion.js';
import type { JugadorAlineado } from '../Logic/dominio/alineacion.js';
import { requireRole } from '../../shared/http/auth.js';
import {
  puedeCapturarPara,
  puedeCapturarEnPartido,
} from '../../Core/Logic/identidad/permisos.js';

// El controller de captura: lo opera el equipo que juega (y el
// super_admin como salida de emergencia). El id de quien registra sale
// del token, no del body — igual que el equipo al que está limitado.
export function capturaRoutes(service: CapturaService) {
  // El ROL abre la puerta; el ALCANCE dice hasta dónde se entra. Por eso
  // `requireRole` no alcanza: cada ruta que escribe comprueba además de
  // qué partido y a nombre de qué equipo se está capturando.
  const prohibido = (reply: FastifyReply, mensaje: string) => {
    reply.code(403).send({ error: mensaje });
    return false;
  };

  async function esDeSuPartido(req: FastifyRequest, reply: FastifyReply, partidoId: string) {
    const equipos = await service.equiposDelPartido(partidoId);
    return (
      puedeCapturarEnPartido(req.usuario!, equipos) ||
      prohibido(reply, 'Solo se puede capturar en los partidos del propio equipo.')
    );
  }

  async function esDeSuSet(req: FastifyRequest, reply: FastifyReply, setId: string) {
    const equipos = await service.equiposDelSet(setId);
    return (
      puedeCapturarEnPartido(req.usuario!, equipos) ||
      prohibido(reply, 'Solo se puede capturar en los partidos del propio equipo.')
    );
  }

  // Lo que nombra un equipo en el cuerpo tiene que ser SU equipo: si no,
  // una cuenta podría registrarle acciones al rival.
  function esSuEquipo(req: FastifyRequest, reply: FastifyReply, equipoId: string) {
    return (
      puedeCapturarPara(req.usuario!, equipoId) ||
      prohibido(reply, 'Solo se puede capturar a nombre del propio equipo.')
    );
  }

  return async function (app: FastifyInstance): Promise<void> {
    app.post<{ Body: { partidoId: string; numero: number } }>(
      '/sets',
      { preHandler: requireRole('equipo', 'super_admin') },
      async (req, reply) => {
        if (!(await esDeSuPartido(req, reply, req.body.partidoId))) return reply;
        return reply.code(201).send(await service.abrirSet(req.body));
      },
    );

    app.get<{ Params: { partidoId: string } }>(
      '/partidos/:partidoId/sets',
      async (req) => service.setsDePartido(req.params.partidoId),
    );

    // Los sets de varios partidos de una vez: ?partidoIds=a,b,c
    app.get<{ Querystring: { partidoIds?: string } }>('/sets', async (req) =>
      service.setsDePartidos((req.query.partidoIds ?? '').split(',').filter(Boolean)),
    );

    // `rotacion` es opcional en el body: si no viene, la captura la deduce.
    app.post<{
      Params: { setId: string };
      Body: Omit<AccionEntrante, 'setId' | 'registradoPor'>;
    }>(
      '/sets/:setId/acciones',
      { preHandler: requireRole('equipo', 'super_admin') },
      async (req, reply) => {
        if (!esSuEquipo(req, reply, req.body.equipoId)) return reply;
        if (!(await esDeSuSet(req, reply, req.params.setId))) return reply;
        return reply.code(201).send(
          await service.registrarAccion({
            ...req.body,
            setId: req.params.setId,
            registradoPor: req.usuario?.id ?? null,
          }),
        );
      },
    );

    app.get<{ Params: { setId: string } }>('/sets/:setId/acciones', async (req) =>
      service.accionesDeSet(req.params.setId),
    );

    // La alineación se reemplaza entera (PUT): declararla de nuevo la
    // corrige mientras el set siga abierto.
    app.put<{
      Params: { setId: string };
      Body: { equipoId: string; jugadores: JugadorAlineado[] };
    }>(
      '/sets/:setId/alineacion',
      { preHandler: requireRole('equipo', 'super_admin') },
      async (req, reply) => {
        if (!esSuEquipo(req, reply, req.body.equipoId)) return reply;
        if (!(await esDeSuSet(req, reply, req.params.setId))) return reply;
        return service.declararAlineacion(
          req.params.setId,
          req.body.equipoId,
          req.body.jugadores ?? [],
        );
      },
    );

    app.get<{ Params: { setId: string } }>('/sets/:setId/alineacion', async (req) =>
      service.alineacionDeSet(req.params.setId),
    );

    // Un cambio: quién sale, quién entra y en qué rally.
    app.post<{
      Params: { setId: string };
      Body: { equipoId: string; saleJugadorId: string; entraJugadorId: string; rally: number };
    }>(
      '/sets/:setId/cambios',
      { preHandler: requireRole('equipo', 'super_admin') },
      async (req, reply) => {
        if (!esSuEquipo(req, reply, req.body.equipoId)) return reply;
        if (!(await esDeSuSet(req, reply, req.params.setId))) return reply;
        return reply
          .code(201)
          .send(await service.sustituir(req.params.setId, req.body.equipoId, req.body));
      },
    );

    // La cancha ahora mismo: rotación de cada equipo y dónde está cada quien.
    app.get<{ Params: { setId: string } }>('/sets/:setId/cancha', async (req) =>
      service.cancha(req.params.setId),
    );

    // Deshacer la última acción PROPIA del set (anexa una anulación).
    // Lleva equipo porque los dos pueden estar capturando a la vez.
    app.post<{ Params: { setId: string }; Body: { equipoId: string } }>(
      '/sets/:setId/deshacer',
      { preHandler: requireRole('equipo', 'super_admin') },
      async (req, reply) => {
        if (!esSuEquipo(req, reply, req.body.equipoId)) return reply;
        if (!(await esDeSuSet(req, reply, req.params.setId))) return reply;
        return reply
          .code(201)
          .send(
            await service.deshacer(req.params.setId, req.body.equipoId, req.usuario?.id ?? null),
          );
      },
    );

    // Cerrar el set: fija el marcador y dispara la proyección del partido.
    app.post<{ Params: { setId: string }; Body: { puntosCasa?: number; puntosVisita?: number } }>(
      '/sets/:setId/cerrar',
      { preHandler: requireRole('equipo', 'super_admin') },
      async (req, reply) => {
        if (!(await esDeSuSet(req, reply, req.params.setId))) return reply;
        return service.cerrarSet(req.params.setId, req.body ?? {});
      },
    );

    // Reabrir un set cerrado. Solo el super_admin: es para destrabar el
    // caso de que un equipo cierre mientras el otro sigue capturando.
    app.post<{ Params: { setId: string } }>(
      '/sets/:setId/reabrir',
      { preHandler: requireRole('super_admin') },
      async (req) => service.reabrirSet(req.params.setId),
    );
  };
}
