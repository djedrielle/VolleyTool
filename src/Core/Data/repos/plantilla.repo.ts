import { eq, and, type SQL } from 'drizzle-orm';
import { db as dbCompartida } from '../../../shared/db/client.js';
import { plantilla } from '../schema/plantilla.js';
import type {
  Plantilla,
  NuevaPlantilla,
  FiltrosPlantilla,
} from '../../Logic/dominio/plantilla.js';
import type { PlantillaRepo } from '../../Logic/administracion/plantilla.service.js';

function aDominio(fila: typeof plantilla.$inferSelect): Plantilla {
  return {
    id: fila.id,
    jugadorId: fila.jugadorId,
    equipoId: fila.equipoId,
    torneoId: fila.torneoId,
    numero: fila.numero,
    posicion: fila.posicion,
    esCapitan: fila.esCapitan,
    desde: fila.desde,
    hasta: fila.hasta,
  };
}

export class DrizzlePlantillaRepo implements PlantillaRepo {
  constructor(private readonly db = dbCompartida) {}

  // La plantilla de un equipo en un torneo es la consulta normal; sin
  // filtros devuelve todas las inscripciones.
  async listar(filtros: FiltrosPlantilla = {}): Promise<Plantilla[]> {
    const condiciones: SQL[] = [];
    if (filtros.equipoId) condiciones.push(eq(plantilla.equipoId, filtros.equipoId));
    if (filtros.torneoId) condiciones.push(eq(plantilla.torneoId, filtros.torneoId));
    if (filtros.jugadorId) condiciones.push(eq(plantilla.jugadorId, filtros.jugadorId));

    const filas = await this.db
      .select()
      .from(plantilla)
      .where(condiciones.length ? and(...condiciones) : undefined)
      .orderBy(plantilla.numero);
    return filas.map(aDominio);
  }

  async obtener(id: string): Promise<Plantilla | null> {
    const [fila] = await this.db.select().from(plantilla).where(eq(plantilla.id, id));
    return fila ? aDominio(fila) : null;
  }

  async crear(datos: NuevaPlantilla): Promise<Plantilla> {
    const [fila] = await this.db.insert(plantilla).values(datos).returning();
    return aDominio(fila!);
  }

  async actualizar(id: string, cambios: Partial<NuevaPlantilla>): Promise<Plantilla | null> {
    const [fila] = await this.db
      .update(plantilla)
      .set(cambios)
      .where(eq(plantilla.id, id))
      .returning();
    return fila ? aDominio(fila) : null;
  }
}
