// Cuentas de DESARROLLO, una por rol, para poder probar los permisos
// sin inventarlas a mano cada vez. Es idempotente: las que ya existen
// se saltan.
//
//   npx tsx scripts/sembrar-cuentas.ts
//
// ⚠️ Estas claves son de juguete y están a la vista a propósito: esto
// es una semilla local. NUNCA correr esto contra producción.
import { IdentidadService } from '../src/Core/Logic/identidad/identidad.service.js';
import { DrizzleUsuarioRepo } from '../src/Core/Data/repos/usuario.repo.js';
import { DrizzleEquipoRepo } from '../src/Core/Data/repos/equipo.repo.js';
import type { Rol } from '../src/Core/Logic/identidad/roles.js';

const CUENTAS: { email: string; contrasena: string; rol: Rol; equipo?: number }[] = [
  { email: 'admin@volleytool.cr', contrasena: 'admin1234', rol: 'super_admin' },
  { email: 'comite@volleytool.cr', contrasena: 'comite1234', rol: 'admin' },
  // Las de equipo se atan al 1.º y 2.º equipo que haya en la base: sin
  // alcance, una cuenta `equipo` no puede capturar nada.
  { email: 'dt@alfa.cr', contrasena: 'alfa12345', rol: 'equipo', equipo: 0 },
  { email: 'dt@beta.cr', contrasena: 'beta12345', rol: 'equipo', equipo: 1 },
  { email: 'fan@volleytool.cr', contrasena: 'fan12345', rol: 'usuario' },
];

const repo = new DrizzleUsuarioRepo();
const servicio = new IdentidadService(repo);
const equipos = await new DrizzleEquipoRepo().listar();

for (const c of CUENTAS) {
  if (await repo.buscarPorEmail(c.email)) {
    console.log(`= ya existía  ${c.email}`);
    continue;
  }
  const equipo = c.equipo !== undefined ? equipos[c.equipo] : undefined;
  if (c.equipo !== undefined && !equipo) {
    console.log(`! sin equipo  ${c.email} (hacen falta al menos ${c.equipo + 1} equipos)`);
    continue;
  }
  await servicio.crear({
    email: c.email,
    contrasena: c.contrasena,
    rol: c.rol,
    alcance: equipo?.id ?? null,
  });
  console.log(`+ creada      ${c.email} · ${c.rol}${equipo ? ` · ${equipo.nombre}` : ''}`);
}

process.exit(0);
