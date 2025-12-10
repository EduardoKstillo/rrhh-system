import { createRequire } from 'module';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

// 1. Cargar variables de entorno para acceder a DATABASE_URL
dotenv.config();

// 2. Importar PrismaClient usando createRequire (Fix para Node 22 ESM)
const require = createRequire(import.meta.url);
const { PrismaClient } = require('@prisma/client');

// 3. Configurar el Adaptador (Igual que en tu database.js)
const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// 4. Instanciar Prisma CON el adaptador (Esto soluciona tu error)
const prisma = new PrismaClient({ 
  adapter 
});

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...\n');

  // ============================================
  // 1. PERMISOS GLOBALES (sistema)
  // ============================================
  console.log('📝 Creando permisos globales del sistema...');
  
  const permisosGlobales = [
    { codigo: 'empresa.crear', descripcion: 'Crear nuevas empresas', modulo: 'empresas' },
    { codigo: 'empresa.editar', descripcion: 'Editar empresas', modulo: 'empresas' },
    { codigo: 'empresa.eliminar', descripcion: 'Eliminar empresas', modulo: 'empresas' },
    { codigo: 'empresa.listar', descripcion: 'Listar todas las empresas', modulo: 'empresas' },
    { codigo: 'empresa.activar', descripcion: 'Activar/desactivar empresas', modulo: 'empresas' },
    { codigo: 'sistema.usuarios.crear', descripcion: 'Crear usuarios del sistema', modulo: 'sistema' },
    { codigo: 'sistema.usuarios.editar', descripcion: 'Editar usuarios del sistema', modulo: 'sistema' },
    { codigo: 'sistema.usuarios.eliminar', descripcion: 'Eliminar usuarios del sistema', modulo: 'sistema' },
    { codigo: 'sistema.roles.crear', descripcion: 'Crear roles globales', modulo: 'sistema' },
    { codigo: 'sistema.roles.editar', descripcion: 'Editar roles globales', modulo: 'sistema' },
    { codigo: 'sistema.permisos.gestionar', descripcion: 'Gestionar permisos globales', modulo: 'sistema' },
    { codigo: 'sistema.logs.ver', descripcion: 'Ver logs del sistema completo', modulo: 'sistema' },
    { codigo: 'sistema.auditoria.exportar', descripcion: 'Exportar auditorías', modulo: 'sistema' },
    { codigo: 'sistema.configuracion', descripcion: 'Configurar el sistema', modulo: 'sistema' }
  ];

  const permisosCreados = [];
  for (const permiso of permisosGlobales) {
    const permisoCreado = await prisma.permiso.create({
      data: { ...permiso, empresaId: null }
    });
    permisosCreados.push(permisoCreado);
  }

  console.log(`✅ ${permisosCreados.length} permisos globales creados\n`);

  // ============================================
  // 2. ROL GLOBAL: SUPERADMIN
  // ============================================
  console.log('👑 Creando rol SUPERADMIN...');
  
  const rolSuperAdmin = await prisma.rol.create({
    data: {
      nombre: 'SUPERADMIN',
      descripcion: 'Administrador supremo del sistema con acceso total',
      sistema: true,
      empresaId: null,
      activo: true
    }
  });

  // Asignar TODOS los permisos globales al rol SUPERADMIN
  for (const permiso of permisosCreados) {
    await prisma.rolPermiso.create({
      data: {
        rolId: rolSuperAdmin.id,
        permisoId: permiso.id
      }
    });
  }

  console.log(`✅ Rol SUPERADMIN creado con ${permisosCreados.length} permisos\n`);

  // ============================================
  // 3. USUARIO SUPERADMIN INICIAL
  // ============================================
  console.log('🦸 Creando usuario SuperAdmin inicial...');
  
  const passwordHash = await bcrypt.hash('SuperAdmin123!', 10);
  
  const superAdmin = await prisma.usuario.create({
    data: {
      nombre: 'Super',
      apellido: 'Admin',
      email: 'admin@sistema.com',
      passwordHash,
      estado: true
    }
  });

  // Asignar rol SUPERADMIN al usuario (tabla UsuarioRolGlobal)
  await prisma.usuarioRolGlobal.create({
    data: {
      usuarioId: superAdmin.id,
      rolId: rolSuperAdmin.id
    }
  });

  console.log(`✅ SuperAdmin creado: ${superAdmin.email}\n`);

  // ============================================
  // 4. EMPRESA DE PRUEBA
  // ============================================
  console.log('🏢 Creando empresa de prueba...');
  
  const empresaPrueba = await prisma.empresa.create({
    data: {
      nombre: 'Empresa Demo',
      ruc: '20123456789',
      direccion: 'Av. Principal 123, Lima, Perú',
      telefono: '01-1234567',
      email: 'contacto@empresademo.com',
      activo: true
    }
  });

  console.log(`✅ Empresa creada: ${empresaPrueba.nombre}\n`);

  // ============================================
  // 5. PERMISOS BASE PARA LA EMPRESA
  // ============================================
  console.log('📋 Creando permisos base para la empresa...');
  
  const catalogoPermisosEmpresa = [
    { codigo: 'empleado.crear', descripcion: 'Crear empleados', modulo: 'empleados' },
    { codigo: 'empleado.editar', descripcion: 'Editar empleados', modulo: 'empleados' },
    { codigo: 'empleado.ver', descripcion: 'Ver empleados', modulo: 'empleados' },
    { codigo: 'empleado.eliminar', descripcion: 'Eliminar empleados', modulo: 'empleados' },
    { codigo: 'contrato.crear', descripcion: 'Crear contratos', modulo: 'contratos' },
    { codigo: 'contrato.editar', descripcion: 'Editar contratos', modulo: 'contratos' },
    { codigo: 'contrato.ver', descripcion: 'Ver contratos', modulo: 'contratos' },
    { codigo: 'contrato.eliminar', descripcion: 'Eliminar contratos', modulo: 'contratos' },
    { codigo: 'area.crear', descripcion: 'Crear áreas', modulo: 'estructura' },
    { codigo: 'area.editar', descripcion: 'Editar áreas', modulo: 'estructura' },
    { codigo: 'area.ver', descripcion: 'Ver áreas', modulo: 'estructura' },
    { codigo: 'area.eliminar', descripcion: 'Eliminar áreas', modulo: 'estructura' },
    { codigo: 'puesto.crear', descripcion: 'Crear puestos', modulo: 'estructura' },
    { codigo: 'puesto.editar', descripcion: 'Editar puestos', modulo: 'estructura' },
    { codigo: 'puesto.ver', descripcion: 'Ver puestos', modulo: 'estructura' },
    { codigo: 'puesto.eliminar', descripcion: 'Eliminar puestos', modulo: 'estructura' },
    { codigo: 'usuario.crear', descripcion: 'Crear usuarios', modulo: 'usuarios' },
    { codigo: 'usuario.editar', descripcion: 'Editar usuarios', modulo: 'usuarios' },
    { codigo: 'usuario.ver', descripcion: 'Ver usuarios', modulo: 'usuarios' },
    { codigo: 'usuario.eliminar', descripcion: 'Eliminar usuarios', modulo: 'usuarios' },
    { codigo: 'rol.crear', descripcion: 'Crear roles', modulo: 'roles' },
    { codigo: 'rol.editar', descripcion: 'Editar roles', modulo: 'roles' },
    { codigo: 'rol.ver', descripcion: 'Ver roles', modulo: 'roles' },
    { codigo: 'rol.eliminar', descripcion: 'Eliminar roles', modulo: 'roles' },
    { codigo: 'rol.asignar', descripcion: 'Asignar roles', modulo: 'roles' },
    { codigo: 'documento.subir', descripcion: 'Subir documentos', modulo: 'documentos' },
    { codigo: 'documento.ver', descripcion: 'Ver documentos', modulo: 'documentos' },
    { codigo: 'documento.eliminar', descripcion: 'Eliminar documentos', modulo: 'documentos' },
    { codigo: 'reporte.empleados', descripcion: 'Ver reportes de empleados', modulo: 'reportes' },
    { codigo: 'reporte.contratos', descripcion: 'Ver reportes de contratos', modulo: 'reportes' },
    { codigo: 'reporte.exportar', descripcion: 'Exportar reportes', modulo: 'reportes' }
  ];

  const permisosEmpresa = [];
  for (const permiso of catalogoPermisosEmpresa) {
    const permisoCreado = await prisma.permiso.create({
      data: { ...permiso, empresaId: empresaPrueba.id }
    });
    permisosEmpresa.push(permisoCreado);
  }

  console.log(`✅ ${permisosEmpresa.length} permisos creados para la empresa\n`);

  // ============================================
  // 6. ROL ADMIN DE LA EMPRESA
  // ============================================
  console.log('👤 Creando rol ADMIN para la empresa...');
  
  const rolAdminEmpresa = await prisma.rol.create({
    data: {
      nombre: 'ADMIN',
      descripcion: 'Administrador de la empresa con acceso completo',
      sistema: false,
      empresaId: empresaPrueba.id,
      activo: true
    }
  });

  // Asignar todos los permisos de la empresa al rol Admin
  for (const permiso of permisosEmpresa) {
    await prisma.rolPermiso.create({
      data: {
        rolId: rolAdminEmpresa.id,
        permisoId: permiso.id
      }
    });
  }

  console.log(`✅ Rol ADMIN creado con ${permisosEmpresa.length} permisos\n`);

  // ============================================
  // 7. ROL RRHH DE LA EMPRESA
  // ============================================
  console.log('👥 Creando rol RRHH para la empresa...');
  
  const permisosRRHH = permisosEmpresa.filter(p => 
    p.modulo === 'empleados' || 
    p.modulo === 'contratos' || 
    p.modulo === 'documentos' ||
    p.modulo === 'estructura' ||
    (p.modulo === 'reportes' && p.codigo !== 'reporte.exportar')
  );

  const rolRRHH = await prisma.rol.create({
    data: {
      nombre: 'RRHH',
      descripcion: 'Recursos Humanos - Gestión de empleados y contratos',
      sistema: false,
      empresaId: empresaPrueba.id,
      activo: true
    }
  });

  for (const permiso of permisosRRHH) {
    await prisma.rolPermiso.create({
      data: {
        rolId: rolRRHH.id,
        permisoId: permiso.id
      }
    });
  }

  console.log(`✅ Rol RRHH creado con ${permisosRRHH.length} permisos\n`);

  // ============================================
  // 8. USUARIO ADMIN DE LA EMPRESA
  // ============================================
  console.log('🔑 Creando usuario admin de la empresa...');
  
  const passwordAdmin = await bcrypt.hash('Admin123!', 10);
  
  const adminEmpresa = await prisma.usuario.create({
    data: {
      nombre: 'Admin',
      apellido: 'Empresa',
      email: 'admin@empresademo.com',
      passwordHash: passwordAdmin,
      estado: true
    }
  });

  // Crear relación usuario-empresa
  const usuarioEmpresaAdmin = await prisma.usuarioEmpresa.create({
    data: {
      usuarioId: adminEmpresa.id,
      empresaId: empresaPrueba.id,
      activo: true
    }
  });

  // Asignar rol ADMIN a través de la relación usuario-empresa
  await prisma.usuarioRol.create({
    data: {
      usuarioEmpresaId: usuarioEmpresaAdmin.id,
      rolId: rolAdminEmpresa.id
    }
  });

  console.log(`✅ Usuario admin empresa creado: ${adminEmpresa.email}\n`);

  // ============================================
  // 9. SEGUNDA EMPRESA DE PRUEBA
  // ============================================
  console.log('🏢 Creando segunda empresa de prueba...');
  
  const empresaPrueba2 = await prisma.empresa.create({
    data: {
      nombre: 'Empresa Dos SAC',
      ruc: '20987654321',
      direccion: 'Jr. Comercio 456, Lima, Perú',
      telefono: '01-7654321',
      email: 'contacto@empresados.com',
      activo: true
    }
  });

  console.log(`✅ Segunda empresa creada: ${empresaPrueba2.nombre}\n`);

  // Crear permisos para la segunda empresa
  const permisosEmpresa2 = [];
  for (const permiso of catalogoPermisosEmpresa) {
    const permisoCreado = await prisma.permiso.create({
      data: { ...permiso, empresaId: empresaPrueba2.id }
    });
    permisosEmpresa2.push(permisoCreado);
  }

  // Crear rol ADMIN para la segunda empresa
  const rolAdminEmpresa2 = await prisma.rol.create({
    data: {
      nombre: 'ADMIN',
      descripcion: 'Administrador de la empresa',
      sistema: false,
      empresaId: empresaPrueba2.id,
      activo: true
    }
  });

  for (const permiso of permisosEmpresa2) {
    await prisma.rolPermiso.create({
      data: {
        rolId: rolAdminEmpresa2.id,
        permisoId: permiso.id
      }
    });
  }

  // ============================================
  // 10. USUARIO MULTI-EMPRESA
  // ============================================
  console.log('🌐 Creando usuario multi-empresa...');
  
  const passwordMulti = await bcrypt.hash('Multi123!', 10);
  
  const usuarioMulti = await prisma.usuario.create({
    data: {
      nombre: 'Usuario',
      apellido: 'Multi Empresa',
      email: 'multi@empresas.com',
      passwordHash: passwordMulti,
      estado: true
    }
  });

  // Asignar a empresa 1 como RRHH
  const usuarioEmpresa1 = await prisma.usuarioEmpresa.create({
    data: {
      usuarioId: usuarioMulti.id,
      empresaId: empresaPrueba.id,
      activo: true
    }
  });

  await prisma.usuarioRol.create({
    data: {
      usuarioEmpresaId: usuarioEmpresa1.id,
      rolId: rolRRHH.id
    }
  });

  // Asignar a empresa 2 como ADMIN
  const usuarioEmpresa2 = await prisma.usuarioEmpresa.create({
    data: {
      usuarioId: usuarioMulti.id,
      empresaId: empresaPrueba2.id,
      activo: true
    }
  });

  await prisma.usuarioRol.create({
    data: {
      usuarioEmpresaId: usuarioEmpresa2.id,
      rolId: rolAdminEmpresa2.id
    }
  });

  console.log(`✅ Usuario multi-empresa creado: ${usuarioMulti.email}`);
  console.log(`   - Rol RRHH en ${empresaPrueba.nombre}`);
  console.log(`   - Rol ADMIN en ${empresaPrueba2.nombre}\n`);

  // ============================================
  // 11. ÁREAS, PUESTOS, EMPLEADOS (solo empresa 1)
  // ============================================
  console.log('🏗️ Creando áreas de prueba...');
  
  const areas = [
    { nombre: 'Recursos Humanos', codigo: 'RRHH', descripcion: 'Gestión del talento humano', empresaId: empresaPrueba.id },
    { nombre: 'Tecnología', codigo: 'TI', descripcion: 'Desarrollo y soporte tecnológico', empresaId: empresaPrueba.id },
    { nombre: 'Administración', codigo: 'ADM', descripcion: 'Gestión administrativa', empresaId: empresaPrueba.id }
  ];

  const areasCreadas = [];
  for (const area of areas) {
    const areaCreada = await prisma.area.create({ data: area });
    areasCreadas.push(areaCreada);
  }

  console.log(`✅ ${areasCreadas.length} áreas creadas\n`);

  console.log('💼 Creando puestos de prueba...');
  
  const puestos = [
    { nombre: 'Gerente de RRHH', areaId: areasCreadas[0].id, codigo: 'GER-RRHH', empresaId: empresaPrueba.id },
    { nombre: 'Desarrollador Senior', areaId: areasCreadas[1].id, codigo: 'DEV-SR', empresaId: empresaPrueba.id },
    { nombre: 'Contador', areaId: areasCreadas[2].id, codigo: 'CONT', empresaId: empresaPrueba.id }
  ];

  const puestosCreados = [];
  for (const puesto of puestos) {
    const puestoCreado = await prisma.puesto.create({ data: puesto });
    puestosCreados.push(puestoCreado);
  }

  console.log(`✅ ${puestosCreados.length} puestos creados\n`);

  console.log('👨‍💼 Creando empleados de prueba...');
  
  const empleados = [
    {
      nombres: 'Juan Carlos',
      apellidos: 'Pérez García',
      dni: '12345678',
      email: 'juan.perez@empresademo.com',
      telefono: '987654321',
      genero: 'MASCULINO',
      estadoCivil: 'CASADO',
      fechaNacimiento: new Date('1985-03-15'),
      direccion: 'Av. Los Pinos 456, Lima',
      fechaIngreso: new Date('2020-01-15'),
      areaId: areasCreadas[1].id,
      puestoId: puestosCreados[1].id,
      empresaId: empresaPrueba.id
    },
    {
      nombres: 'María Elena',
      apellidos: 'López Rodríguez',
      dni: '87654321',
      email: 'maria.lopez@empresademo.com',
      telefono: '987123456',
      genero: 'FEMENINO',
      estadoCivil: 'SOLTERO',
      fechaNacimiento: new Date('1992-07-22'),
      direccion: 'Jr. Las Flores 789, Lima',
      fechaIngreso: new Date('2021-06-01'),
      areaId: areasCreadas[0].id,
      puestoId: puestosCreados[0].id,
      empresaId: empresaPrueba.id
    }
  ];

  for (const empleado of empleados) {
    await prisma.empleado.create({ data: empleado });
  }

  console.log(`✅ ${empleados.length} empleados creados\n`);

  // ============================================
  // RESUMEN FINAL
  // ============================================
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║     🎉 SEED COMPLETADO EXITOSAMENTE 🎉    ║');
  console.log('╚════════════════════════════════════════════╝\n');
  
  console.log('📌 CREDENCIALES DE ACCESO:\n');
  console.log('┌──────────────────────────────────────────────┐');
  console.log('│ SUPERADMIN (acceso a todo el sistema)       │');
  console.log('├──────────────────────────────────────────────┤');
  console.log('│ Email:    admin@sistema.com                  │');
  console.log('│ Password: SuperAdmin123!                     │');
  console.log('└──────────────────────────────────────────────┘\n');
  
  console.log('┌──────────────────────────────────────────────┐');
  console.log('│ ADMIN (solo Empresa Demo)                    │');
  console.log('├──────────────────────────────────────────────┤');
  console.log('│ Email:    admin@empresademo.com              │');
  console.log('│ Password: Admin123!                          │');
  console.log('└──────────────────────────────────────────────┘\n');

  console.log('┌──────────────────────────────────────────────┐');
  console.log('│ MULTI-EMPRESA                                │');
  console.log('├──────────────────────────────────────────────┤');
  console.log('│ Email:    multi@empresas.com                 │');
  console.log('│ Password: Multi123!                          │');
  console.log('│ • RRHH en Empresa Demo                       │');
  console.log('│ • ADMIN en Empresa Dos SAC                   │');
  console.log('└──────────────────────────────────────────────┘\n');

  console.log('📊 RESUMEN:\n');
  console.log(`   • Empresas: 2`);
  console.log(`   • Usuarios: 3 (1 SuperAdmin, 1 Admin, 1 Multi)`);
  console.log(`   • Permisos globales: ${permisosCreados.length}`);
  console.log(`   • Roles globales: 1 (SUPERADMIN)`);
  console.log(`   • Roles por empresa: 2 por empresa\n`);
}

main()
  .catch((e) => {
    console.error('\n❌ Error ejecutando seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });