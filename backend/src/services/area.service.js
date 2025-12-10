import { prisma } from '../config/database.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';

class AreaService {
  /**
   * Crear área
   */
  async create(data, empresaId) {
    data.empresaId = empresaId;

    // Verificar nombre único por empresa
    const existente = await prisma.area.findFirst({
      where: {
        nombre: data.nombre,
        empresaId
      }
    });

    if (existente) {
      throw new ConflictError('Ya existe un área con ese nombre en esta empresa');
    }

    const area = await prisma.area.create({
      data,
      include: {
        _count: {
          select: {
            empleados: true,
            puestos: true
          }
        }
      }
    });

    return area;
  }

  /**
   * Listar áreas
   */
  async findAll(empresaId = null, filters = {}) {
    const where = {};

    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    if (filters.activo !== undefined) {
      where.activo = filters.activo;
    }

    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: 'insensitive' } },
        { codigo: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    const areas = await prisma.area.findMany({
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
            empleados: true,
            puestos: true
          }
        }
      },
      orderBy: { nombre: 'asc' }
    });

    return areas;
  }

  /**
   * Obtener área por ID
   */
  async findById(id, empresaId = null) {
    const where = { id };

    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    const area = await prisma.area.findFirst({
      where,
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        },
        puestos: {
          select: {
            id: true,
            nombre: true,
            activo: true
          }
        },
        _count: {
          select: {
            empleados: true,
            puestos: true
          }
        }
      }
    });

    if (!area) {
      throw new NotFoundError('Área no encontrada');
    }

    return area;
  }

  /**
   * Actualizar área
   */
  async update(id, data, empresaId = null) {
    await this.findById(id, empresaId);

    // Si se actualiza el nombre, verificar unicidad
    if (data.nombre) {
      const existente = await prisma.area.findFirst({
        where: {
          nombre: data.nombre,
          empresaId: empresaId || undefined,
          NOT: { id }
        }
      });

      if (existente) {
        throw new ConflictError('Ya existe un área con ese nombre');
      }
    }

    const area = await prisma.area.update({
      where: { id },
      data,
      include: {
        _count: {
          select: {
            empleados: true,
            puestos: true
          }
        }
      }
    });

    return area;
  }

  /**
   * Eliminar área
   */
  async delete(id, empresaId = null) {
    const area = await this.findById(id, empresaId);

    // Verificar que no tenga empleados asignados
    if (area._count.empleados > 0) {
      throw new ConflictError('No se puede eliminar un área con empleados asignados');
    }

    // Desasociar puestos del área
    await prisma.puesto.updateMany({
      where: { areaId: id },
      data: { areaId: null }
    });

    await prisma.area.delete({
      where: { id }
    });

    return true;
  }

  /**
   * Obtener empleados de un área
   */
  async getEmpleados(id, empresaId = null) {
    await this.findById(id, empresaId);

    const empleados = await prisma.empleado.findMany({
      where: {
        areaId: id,
        deletedAt: null
      },
      include: {
        puesto: {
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

export default new AreaService();