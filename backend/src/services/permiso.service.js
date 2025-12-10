import { prisma } from '../config/database.js';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/errors.js';

class PermisoService {
  /**
   * Crear permiso
   */
  async create(data, empresaId = null, esSuperAdmin = false) {
    // Solo SuperAdmin puede crear permisos globales
    if (!data.empresaId && !esSuperAdmin) {
      throw new ForbiddenError('Solo SuperAdmin puede crear permisos globales');
    }

    // Permisos normales deben tener empresaId
    if (data.empresaId === undefined) {
      data.empresaId = empresaId;
    }

    // Verificar código único por empresa
    const existente = await prisma.permiso.findFirst({
      where: {
        codigo: data.codigo,
        empresaId: data.empresaId
      }
    });

    if (existente) {
      throw new ConflictError('Ya existe un permiso con ese código');
    }

    const permiso = await prisma.permiso.create({
      data,
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        }
      }
    });

    return permiso;
  }

  /**
   * Listar permisos
   */
  async findAll(empresaId = null, filters = {}) {
    const where = {};

    // SuperAdmin ve todos, usuarios normales solo los de su empresa y globales
    if (empresaId !== null) {
      where.OR = [
        { empresaId },
        { empresaId: null } // Permisos globales
      ];
    }

    if (filters.modulo) {
      where.modulo = filters.modulo;
    }

    if (filters.search) {
      where.OR = [
        { codigo: { contains: filters.search, mode: 'insensitive' } },
        { descripcion: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    const permisos = await prisma.permiso.findMany({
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
            roles: true
          }
        }
      },
      orderBy: [
        { modulo: 'asc' },
        { codigo: 'asc' }
      ]
    });

    return permisos;
  }

  /**
   * Obtener permiso por ID
   */
  async findById(id, empresaId = null) {
    const permiso = await prisma.permiso.findUnique({
      where: { id },
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        },
        _count: {
          select: {
            roles: true
          }
        }
      }
    });

    if (!permiso) {
      throw new NotFoundError('Permiso no encontrado');
    }

    // Verificar acceso
    if (empresaId !== null && permiso.empresaId !== empresaId && permiso.empresaId !== null) {
      throw new NotFoundError('Permiso no encontrado');
    }

    return permiso;
  }

  /**
   * Actualizar permiso
   */
  async update(id, data, empresaId = null, esSuperAdmin = false) {
    const permiso = await this.findById(id, empresaId);

    // No permitir editar permisos globales si no es SuperAdmin
    if (permiso.empresaId === null && !esSuperAdmin) {
      throw new ForbiddenError('No puede editar permisos globales');
    }

    // Si se actualiza el código, verificar unicidad
    if (data.codigo) {
      const existente = await prisma.permiso.findFirst({
        where: {
          codigo: data.codigo,
          empresaId: permiso.empresaId,
          NOT: { id }
        }
      });

      if (existente) {
        throw new ConflictError('Ya existe un permiso con ese código');
      }
    }

    const permisoActualizado = await prisma.permiso.update({
      where: { id },
      data,
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        }
      }
    });

    return permisoActualizado;
  }

  /**
   * Eliminar permiso
   */
  async delete(id, empresaId = null, esSuperAdmin = false) {
    const permiso = await this.findById(id, empresaId);

    // No permitir eliminar permisos globales si no es SuperAdmin
    if (permiso.empresaId === null && !esSuperAdmin) {
      throw new ForbiddenError('No puede eliminar permisos globales');
    }

    // Verificar que no esté siendo usado
    if (permiso._count.roles > 0) {
      throw new ConflictError('No se puede eliminar un permiso asignado a roles');
    }

    await prisma.permiso.delete({
      where: { id }
    });

    return true;
  }

  /**
   * Obtener permisos agrupados por módulo
   */
  async findGroupedByModule(empresaId = null) {
    const permisos = await this.findAll(empresaId);

    // Agrupar por módulo
    const grouped = permisos.reduce((acc, permiso) => {
      const modulo = permiso.modulo || 'sin_modulo';
      if (!acc[modulo]) {
        acc[modulo] = [];
      }
      acc[modulo].push(permiso);
      return acc;
    }, {});

    return grouped;
  }
}

export default new PermisoService();