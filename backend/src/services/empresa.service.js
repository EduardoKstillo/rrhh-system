import { prisma } from '../config/database.js';
import { hashPassword } from '../utils/password.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';

class EmpresaService {
  /**
   * Crear empresa con permisos y roles base
   */
  async create(data) {
    // Verificar si el RUC ya existe
    if (data.ruc) {
      const existente = await prisma.empresa.findUnique({
        where: { ruc: data.ruc }
      });

      if (existente) {
        throw new ConflictError('El RUC ya está registrado');
      }
    }

    const empresa = await prisma.empresa.create({
      data
    });

    // Crear permisos base para la empresa
    await this.createBasePermissions(empresa.id);

    return empresa;
  }

  /**
   * Crear permisos base para una nueva empresa
   */
  async createBasePermissions(empresaId) {
    const catalogoPermisos = [
      // Empleados
      { codigo: 'empleado.crear', descripcion: 'Crear empleados', modulo: 'empleados' },
      { codigo: 'empleado.editar', descripcion: 'Editar empleados', modulo: 'empleados' },
      { codigo: 'empleado.ver', descripcion: 'Ver empleados', modulo: 'empleados' },
      { codigo: 'empleado.eliminar', descripcion: 'Eliminar empleados', modulo: 'empleados' },
      
      // Contratos
      { codigo: 'contrato.crear', descripcion: 'Crear contratos', modulo: 'contratos' },
      { codigo: 'contrato.editar', descripcion: 'Editar contratos', modulo: 'contratos' },
      { codigo: 'contrato.ver', descripcion: 'Ver contratos', modulo: 'contratos' },
      { codigo: 'contrato.eliminar', descripcion: 'Eliminar contratos', modulo: 'contratos' },
      
      // Áreas
      { codigo: 'area.crear', descripcion: 'Crear áreas', modulo: 'estructura' },
      { codigo: 'area.editar', descripcion: 'Editar áreas', modulo: 'estructura' },
      { codigo: 'area.ver', descripcion: 'Ver áreas', modulo: 'estructura' },
      { codigo: 'area.eliminar', descripcion: 'Eliminar áreas', modulo: 'estructura' },
      
      // Puestos
      { codigo: 'puesto.crear', descripcion: 'Crear puestos', modulo: 'estructura' },
      { codigo: 'puesto.editar', descripcion: 'Editar puestos', modulo: 'estructura' },
      { codigo: 'puesto.ver', descripcion: 'Ver puestos', modulo: 'estructura' },
      { codigo: 'puesto.eliminar', descripcion: 'Eliminar puestos', modulo: 'estructura' },
      
      // Usuarios
      { codigo: 'usuario.crear', descripcion: 'Crear usuarios', modulo: 'usuarios' },
      { codigo: 'usuario.editar', descripcion: 'Editar usuarios', modulo: 'usuarios' },
      { codigo: 'usuario.ver', descripcion: 'Ver usuarios', modulo: 'usuarios' },
      { codigo: 'usuario.eliminar', descripcion: 'Eliminar usuarios', modulo: 'usuarios' },
      
      // Roles
      { codigo: 'rol.crear', descripcion: 'Crear roles', modulo: 'roles' },
      { codigo: 'rol.editar', descripcion: 'Editar roles', modulo: 'roles' },
      { codigo: 'rol.ver', descripcion: 'Ver roles', modulo: 'roles' },
      { codigo: 'rol.eliminar', descripcion: 'Eliminar roles', modulo: 'roles' },
      { codigo: 'rol.asignar', descripcion: 'Asignar roles', modulo: 'roles' },
      
      // Documentos
      { codigo: 'documento.subir', descripcion: 'Subir documentos', modulo: 'documentos' },
      { codigo: 'documento.ver', descripcion: 'Ver documentos', modulo: 'documentos' },
      { codigo: 'documento.eliminar', descripcion: 'Eliminar documentos', modulo: 'documentos' },
      
      // Reportes
      { codigo: 'reporte.empleados', descripcion: 'Ver reportes de empleados', modulo: 'reportes' },
      { codigo: 'reporte.contratos', descripcion: 'Ver reportes de contratos', modulo: 'reportes' },
      { codigo: 'reporte.exportar', descripcion: 'Exportar reportes', modulo: 'reportes' }
    ];

    const permisosCreados = await prisma.permiso.createManyAndReturn({
      data: catalogoPermisos.map(p => ({ ...p, empresaId }))
    });

    // Crear rol Admin de la empresa
    const rolAdmin = await prisma.rol.create({
      data: {
        nombre: 'ADMIN',
        descripcion: 'Administrador de la empresa',
        sistema: false,
        empresaId
      }
    });

    // Asignar todos los permisos al rol Admin
    await prisma.rolPermiso.createMany({
      data: permisosCreados.map(p => ({
        rolId: rolAdmin.id,
        permisoId: p.id
      }))
    });

    return true;
  }

  /**
   * Crear usuario admin inicial para una empresa
   */
  async createAdminUser(empresaId, userData) {
    // Verificar que la empresa existe
    const empresa = await this.findById(empresaId);

    // Verificar email único
    const existente = await prisma.usuario.findFirst({
      where: {
        email: userData.email,
        deletedAt: null
      }
    });

    if (existente) {
      throw new ConflictError('El email ya está registrado');
    }

    // Hashear contraseña
    const passwordHash = await hashPassword(userData.password);

    // Crear usuario
    const usuario = await prisma.usuario.create({
      data: {
        nombre: userData.nombre,
        apellido: userData.apellido,
        email: userData.email,
        passwordHash,
        estado: true
      }
    });

    // Buscar rol ADMIN de la empresa
    const rolAdmin = await prisma.rol.findFirst({
      where: {
        nombre: 'ADMIN',
        empresaId,
        sistema: false
      }
    });

    if (!rolAdmin) {
      throw new NotFoundError('Rol ADMIN no encontrado para esta empresa');
    }

    // Crear relación usuario-empresa
    const usuarioEmpresa = await prisma.usuarioEmpresa.create({
      data: {
        usuarioId: usuario.id,
        empresaId,
        activo: true
      }
    });

    // Asignar rol ADMIN
    await prisma.usuarioRol.create({
      data: {
        usuarioEmpresaId: usuarioEmpresa.id,
        rolId: rolAdmin.id
      }
    });

    // Devolver usuario sin password
    const { passwordHash: _, ...usuarioSinPassword } = usuario;
    return usuarioSinPassword;
  }

  /**
   * Listar empresas
   */
  async findAll(filters = {}) {
    const where = {};

    if (filters.activo !== undefined) {
      where.activo = filters.activo;
    }

    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: 'insensitive' } },
        { ruc: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    const empresas = await prisma.empresa.findMany({
      where,
      include: {
        _count: {
          select: {
            usuariosEmpresas: true,
            empleados: true,
            areas: true,
            puestos: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return empresas;
  }

  /**
   * Obtener empresa por ID
   */
  async findById(id) {
    const empresa = await prisma.empresa.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            usuariosEmpresas: true,
            empleados: true,
            areas: true,
            puestos: true,
            contratos: true
          }
        }
      }
    });

    if (!empresa) {
      throw new NotFoundError('Empresa no encontrada');
    }

    return empresa;
  }

  /**
   * Actualizar empresa
   */
  async update(id, data) {
    // Verificar que existe
    await this.findById(id);

    // Si se actualiza el RUC, verificar que no exista
    if (data.ruc) {
      const existente = await prisma.empresa.findFirst({
        where: {
          ruc: data.ruc,
          NOT: { id }
        }
      });

      if (existente) {
        throw new ConflictError('El RUC ya está registrado');
      }
    }

    const empresa = await prisma.empresa.update({
      where: { id },
      data
    });

    return empresa;
  }

  /**
   * Eliminar empresa (soft delete - desactivar)
   */
  async delete(id) {
    await this.findById(id);

    // Desactivar la empresa
    await prisma.empresa.update({
      where: { id },
      data: { activo: false }
    });

    // Desactivar también todas las relaciones usuario-empresa
    await prisma.usuarioEmpresa.updateMany({
      where: { empresaId: id },
      data: { activo: false }
    });

    return true;
  }

  /**
   * Obtener estadísticas de una empresa
   */
  async getStats(id) {
    await this.findById(id);

    const stats = await prisma.$transaction([
      // Total empleados activos
      prisma.empleado.count({
        where: { 
          empresaId: id, 
          estado: true,
          deletedAt: null 
        }
      }),
      
      // Total contratos activos
      prisma.contrato.count({
        where: { 
          empresaId: id, 
          activo: true 
        }
      }),
      
      // Total áreas activas
      prisma.area.count({
        where: { 
          empresaId: id, 
          activo: true 
        }
      }),
      
      // Total puestos activos
      prisma.puesto.count({
        where: { 
          empresaId: id, 
          activo: true 
        }
      }),

      // Total usuarios con acceso
      prisma.usuarioEmpresa.count({
        where: {
          empresaId: id,
          activo: true
        }
      }),
      
      // Empleados por estado
      prisma.empleado.groupBy({
        by: ['estadoDetallado'],
        where: { 
          empresaId: id,
          deletedAt: null 
        },
        _count: true
      }),
      
      // Contratos por tipo
      prisma.contrato.groupBy({
        by: ['tipo'],
        where: { 
          empresaId: id 
        },
        _count: true
      })
    ]);

    return {
      totalEmpleadosActivos: stats[0],
      totalContratosActivos: stats[1],
      totalAreas: stats[2],
      totalPuestos: stats[3],
      totalUsuarios: stats[4],
      empleadosPorEstado: stats[5],
      contratosPorTipo: stats[6]
    };
  }

  /**
   * Obtener usuarios de una empresa
   */
  async getUsuarios(empresaId) {
    await this.findById(empresaId);

    const usuariosEmpresas = await prisma.usuarioEmpresa.findMany({
      where: {
        empresaId,
        activo: true
      },
      include: {
        usuario: {
          select: {
            id: true,
            nombre: true,
            apellido: true,
            email: true,
            estado: true,
            createdAt: true
          }
        },
        roles: {
          include: {
            rol: {
              select: {
                id: true,
                nombre: true,
                descripcion: true
              }
            }
          }
        }
      }
    });

    return usuariosEmpresas.map(ue => ({
      ...ue.usuario,
      roles: ue.roles.map(r => r.rol)
    }));
  }
}

export default new EmpresaService();