// Bootstrap de usuarios (sobre todo el super_admin inicial, que es el
// único que después puede crear el resto desde la aplicación). Uso:
//   npx tsx scripts/crear-usuario.ts <email> <contrasena> [rol] [alcance]
// rol por defecto: super_admin. El alcance (id de equipo) solo aplica
// al rol `equipo`, y en ese caso es obligatorio. Necesita la base
// levantada.
import { IdentidadService } from '../src/Core/Logic/identidad/identidad.service.js';
import { DrizzleUsuarioRepo } from '../src/Core/Data/repos/usuario.repo.js';
import type { Rol } from '../src/Core/Logic/identidad/roles.js';

const [email, contrasena, rol = 'super_admin', alcance] = process.argv.slice(2);

if (!email || !contrasena) {
  console.error(
    'Uso: npx tsx scripts/crear-usuario.ts <email> <contrasena> [rol] [alcance]\n' +
      'Roles: usuario | equipo | admin | super_admin',
  );
  process.exit(1);
}

const servicio = new IdentidadService(new DrizzleUsuarioRepo());
const usuario = await servicio.crear({
  email,
  contrasena,
  rol: rol as Rol,
  alcance: alcance ?? null,
});
console.log('Usuario creado:', usuario);
process.exit(0);
