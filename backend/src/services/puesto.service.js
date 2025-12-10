import { prisma } from '../config/database.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';

class PuestoService {
  /**
   * Crear puesto
   */
  async create(data, empresaId) {
    data.empresaId = empresaId;

    // Verificar nombre único por empresa
    const existente = await prisma.puesto.findFirst({
      where: {
        nombre: data.nombre,
        empresaId
      }
    });

    if (existente) {
      throw new ConflictError('Ya existe un puesto con ese nombre en esta empresa');
    }

    // Si se proporciona areaId, verificar que existe y pertenece a la empresa
    if (data.areaId) {
      const area = await prisma.area.findFirst({
        where: {
          id: data.areaId,
          empresaId
        }
      });

      if (!area) {
        throw new NotFoundError('Área no encontrada o no pertenece a esta empresa');
      }
    }

    const puesto = await prisma.puesto.create({
      data,
      include: {
        area: {
          select: {
            id: true,
            nombre: true
          }
        },
        _count: {
          select: {
            empleados: true
          }
        }
      }
    });

    return puesto;
  }

  /**
   * Listar puestos
   */
  async findAll(empresaId = null, filters = {}) {
    const where = {};

    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    if (filters.activo !== undefined) {
      where.activo = filters.activo;
    }

    if (filters.areaId) {
      where.areaId = parseInt(filters.areaId);
    }

    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: 'insensitive' } },
        { codigo: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    const puestos = await prisma.puesto.findMany({
      where,
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        },
        area: {
          select: {
            id: true,
            nombre: true
          }
        },
        _count: {
          select: {
            empleados: true
          }
        }
      },
      orderBy: { nombre: 'asc' }
    });

    return puestos;
  }

  /**
   * Obtener puesto por ID
   */
  async findById(id, empresaId = null) {
    const where = { id };

    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    const puesto = await prisma.puesto.findFirst({
      where,
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        },
        area: true,
        _count: {
          select: {
            empleados: true
          }
        }
      }
    });

    if (!puesto) {
      throw new NotFoundError('Puesto no encontrado');
    }

    return puesto;
  }

  /**
   * Actualizar puesto
   */
  async update(id, data, empresaId = null) {
    await this.findById(id, empresaId);

    // Si se actualiza el nombre, verificar unicidad
    if (data.nombre) {
      const existente = await prisma.puesto.findFirst({
        where: {
          nombre: data.nombre,
          empresaId: empresaId || undefined,
          NOT: { id }
        }
      });

      if (existente) {
        throw new ConflictError('Ya existe un puesto con ese nombre');
      }
    }

    // Si se actualiza areaId, verificar que existe
    if (data.areaId) {
      const area = await prisma.area.findFirst({
        where: {
          id: data.areaId,
          empresaId: empresaId || undefined
        }
      });

      if (!area) {
        throw new NotFoundError('Área no encontrada');
      }
    }

    const puesto = await prisma.puesto.update({
      where: { id },
      data,
      include: {
        area: true,
        _count: {
          select: {
            empleados: true
          }
        }
      }
    });

    return puesto;
  }

  /**
   * Eliminar puesto
   */
  async delete(id, empresaId = null) {
    const puesto = await this.findById(id, empresaId);

    // Verificar que no tenga empleados asignados
    if (puesto._count.empleados > 0) {
      throw new ConflictError('No se puede eliminar un puesto con empleados asignados');
    }

    await prisma.puesto.delete({
      where: { id }
    });

    return true;
  }

  /**
   * Obtener empleados de un puesto
   */
  async getEmpleados(id, empresaId = null) {
    await this.findById(id, empresaId);

    const empleados = await prisma.empleado.findMany({
      where: {
        puestoId: id,
        deletedAt: null
      },
      include: {
        area: {
          select: {
            id: true,
            nombre: true
          }
        }
      },
      orderBy: { apellidos: 'asc' }
    });

    return empleados;
  }
}

export default new PuestoService();