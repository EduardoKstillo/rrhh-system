import { prisma } from '../config/database.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';

class ContratoService {
  /**
   * Crear contrato
   */
  async create(data, empresaId) {
    data.empresaId = empresaId;

    // Verificar que el empleado existe y pertenece a la empresa
    const empleado = await prisma.empleado.findFirst({
      where: {
        id: data.empleadoId,
        empresaId,
        deletedAt: null
      }
    });

    if (!empleado) {
      throw new NotFoundError('Empleado no encontrado o no pertenece a esta empresa');
    }

    // Convertir fechas
    if (data.fechaInicio) {
      data.fechaInicio = new Date(data.fechaInicio);
    }
    if (data.fechaFin) {
      data.fechaFin = new Date(data.fechaFin);
    }

    const contrato = await prisma.contrato.create({
      data,
      include: {
        empleado: {
          select: {
            id: true,
            nombres: true,
            apellidos: true,
            dni: true
          }
        }
      }
    });

    return contrato;
  }

  /**
   * Listar contratos
   */
  async findAll(empresaId = null, filters = {}) {
    const where = {};

    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    if (filters.activo !== undefined) {
      where.activo = filters.activo;
    }

    if (filters.tipo) {
      where.tipo = filters.tipo;
    }

    if (filters.empleadoId) {
      where.empleadoId = parseInt(filters.empleadoId);
    }

    // Filtro por fecha de vigencia
    if (filters.vigente === 'true') {
      const hoy = new Date();
      where.AND = [
        { fechaInicio: { lte: hoy } },
        {
          OR: [
            { fechaFin: null },
            { fechaFin: { gte: hoy } }
          ]
        }
      ];
    }

    const contratos = await prisma.contrato.findMany({
      where,
      include: {
        empleado: {
          select: {
            id: true,
            nombres: true,
            apellidos: true,
            dni: true
          }
        },
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        }
      },
      orderBy: { fechaInicio: 'desc' }
    });

    return contratos;
  }

  /**
   * Obtener contrato por ID
   */
  async findById(id, empresaId = null) {
    const where = { id };

    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    const contrato = await prisma.contrato.findFirst({
      where,
      include: {
        empleado: {
          include: {
            area: true,
            puesto: true
          }
        },
        empresa: {
          select: {
            id: true,
            nombre: true,
            ruc: true
          }
        }
      }
    });

    if (!contrato) {
      throw new NotFoundError('Contrato no encontrado');
    }

    return contrato;
  }

  /**
   * Actualizar contrato
   */
  async update(id, data, empresaId = null) {
    await this.findById(id, empresaId);

    // Convertir fechas
    if (data.fechaInicio) {
      data.fechaInicio = new Date(data.fechaInicio);
    }
    if (data.fechaFin) {
      data.fechaFin = new Date(data.fechaFin);
    }

    const contrato = await prisma.contrato.update({
      where: { id },
      data,
      include: {
        empleado: {
          select: {
            id: true,
            nombres: true,
            apellidos: true
          }
        }
      }
    });

    return contrato;
  }

  /**
   * Eliminar contrato
   */
  async delete(id, empresaId = null) {
    await this.findById(id, empresaId);

    await prisma.contrato.delete({
      where: { id }
    });

    return true;
  }

  /**
   * Obtener contratos por empleado
   */
  async findByEmpleado(empleadoId, empresaId = null) {
    const where = { empleadoId };

    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    const contratos = await prisma.contrato.findMany({
      where,
      orderBy: { fechaInicio: 'desc' }
    });

    return contratos;
  }

  /**
   * Obtener contrato vigente de un empleado
   */
  async findVigenteByEmpleado(empleadoId, empresaId = null) {
    const hoy = new Date();
    const where = {
      empleadoId,
      activo: true,
      fechaInicio: { lte: hoy },
      OR: [
        { fechaFin: null },
        { fechaFin: { gte: hoy } }
      ]
    };

    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    const contrato = await prisma.contrato.findFirst({
      where,
      orderBy: { fechaInicio: 'desc' }
    });

    return contrato;
  }
}

export default new ContratoService();