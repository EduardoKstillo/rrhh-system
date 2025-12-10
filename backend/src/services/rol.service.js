import { prisma } from '../config/database.js';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/errors.js';

class RolService {
  /**
   * Crear rol
   */
  async create(data, empresaId = null, esSuperAdmin = false) {
    // Solo SuperAdmin puede crear roles globales
    if (data.sistema && !esSuperAdmin) {
      throw new ForbiddenError('Solo SuperAdmin puede crear roles de sistema');
    }

    // Roles normales deben tener empresaId
    if (!data.sistema && !empresaId) {
      throw new ForbiddenError('Debe especificar una empresa para roles no globales');
    }

    // Asignar empresaId
    data.empresaId = data.sistema ? null : empresaId;

    // Verificar nombre único por empresa
    const existente = await prisma.rol.findFirst({
      where: {
        nombre: data.nombre,
        empresaId: data.empresaId
      }
    });

    if (existente) {
      throw new ConflictError('Ya existe un rol con ese nombre');
    }

    // Extraer permisos si vienen en data
    const { permisos, ...rolData } = data;

    const rol = await prisma.rol.create({
      data: rolData,
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        }
      }
    });

    // Asignar permisos si se proporcionaron
    if (permisos && permisos.length > 0) {
      await this.assignPermisos(rol.id, permisos, empresaId, esSuperAdmin);
    }

    return rol;
  }

  /**
   * Listar roles
   */
  async findAll(empresaId = null, filters = {}) {
    const where = {};

    // SuperAdmin ve todos, usuarios normales solo los de su empresa
    if (empresaId !== null) {
      where.OR = [
        { empresaId },
        { empresaId: null, sistema: true } // Roles globales
      ];
    }

    if (filters.activo !== undefined) {
      where.activo = filters.activo;
    }

    if (filters.sistema !== undefined) {
      where.sistema = filters.sistema === 'true';
    }

    if (filters.search) {
      where.nombre = { contains: filters.search, mode: 'insensitive' };
    }

    const roles = await prisma.rol.findMany({
      where,
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        },
        _count: {
          select: {
            permisos: true,
            usuarios: true
          }
        }
      },
      orderBy: { nombre: 'asc' }
    });

    return roles;
  }

  /**
   * Obtener rol por ID
   */
  async findById(id, empresaId = null) {
    const where = { id };

    const rol = await prisma.rol.findFirst({
      where,
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        },
        permisos: {
          include: {
            permiso: true
          }
        },
        _count: {
          select: {
            usuarios: true
          }
        }
      }
    });

    if (!rol) {
      throw new NotFoundError('Rol no encontrado');
    }

    // Verificar acceso
    if (empresaId !== null && rol.empresaId !== empresaId && rol.empresaId !== null) {
      throw new NotFoundError('Rol no encontrado');
    }

    return rol;
  }

  /**
   * Actualizar rol
   */
  async update(id, data, empresaId = null, esSuperAdmin = false) {
    const rol = await this.findById(id, empresaId);

    // No permitir editar roles de sistema si no es SuperAdmin
    if (rol.sistema && !esSuperAdmin) {
      throw new ForbiddenError('No puede editar roles de sistema');
    }

    // Si se actualiza el nombre, verificar unicidad
    if (data.nombre) {
      const existente = await prisma.rol.findFirst({
        where: {
          nombre: data.nombre,
          empresaId: rol.empresaId,
          NOT: { id }
        }
      });

      if (existente) {
        throw new ConflictError('Ya existe un rol con ese nombre');
      }
    }

    const rolActualizado = await prisma.rol.update({
      where: { id },
      data,
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        },
        _count: {
          select: {
            permisos: true,
            usuarios: true
          }
        }
      }
    });

    return rolActualizado;
  }

  /**
   * Eliminar rol
   */
  async delete(id, empresaId = null, esSuperAdmin = false) {
    const rol = await this.findById(id, empresaId);

    // No permitir eliminar roles de sistema
    if (rol.sistema && !esSuperAdmin) {
      throw new ForbiddenError('No puede eliminar roles de sistema');
    }

    // Verificar que no tenga usuarios asignados
    if (rol._count.usuarios > 0) {
      throw new ConflictError('No se puede eliminar un rol con usuarios asignados');
    }

    await prisma.rol.delete({
      where: { id }
    });

    return true;
  }

  /**
   * Asignar permisos a un rol
   */
  async assignPermisos(rolId, permisosIds, empresaId = null, esSuperAdmin = false) {
    const rol = await this.findById(rolId, empresaId);

    // Validar permisos
    const permisos = await prisma.permiso.findMany({
      where: {
        id: { in: permisosIds }
      }
    });

    if (permisos.length !== permisosIds.length) {
      throw new NotFoundError('Uno o más permisos no existen');
    }

    // Verificar que los permisos sean accesibles
    for (const permiso of permisos) {
      // SuperAdmin puede asignar cualquier permiso
      if (esSuperAdmin) continue;

      // Roles globales solo pueden tener permisos globales (por SuperAdmin)
      if (rol.empresaId === null && permiso.empresaId !== null) {
        throw new ForbiddenError('No puede asignar permisos de empresa a roles globales');
      }

      // Roles de empresa pueden tener permisos de su empresa o globales
      if (rol.empresaId !== null && permiso.empresaId !== null && permiso.empresaId !== rol.empresaId) {
        throw new ForbiddenError('No puede asignar permisos de otras empresas');
      }
    }

    // Eliminar permisos actuales
    await prisma.rolPermiso.deleteMany({
      where: { rolId }
    });

    // Asignar nuevos permisos
    await prisma.rolPermiso.createMany({
      data: permisosIds.map(permisoId => ({
        rolId,
        permisoId
      }))
    });

    return await this.findById(rolId, empresaId);
  }

  /**
   * Obtener permisos de un rol
   */
  async getPermisos(rolId, empresaId = null) {
    await this.findById(rolId, empresaId);

    const permisos = await prisma.permiso.findMany({
      where: {
        roles: {
          some: {
            rolId
          }
        }
      },
      orderBy: { modulo: 'asc' }
    });

    return permisos;
  }
}

export default new RolService();