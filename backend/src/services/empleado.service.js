import { prisma } from '../config/database.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';

class EmpleadoService {
  /**
   * Crear empleado
   */
  async create(data, empresaId) {
    // Forzar empresaId
    data.empresaId = empresaId;

    // Verificar DNI único por empresa
    if (data.dni) {
      const existente = await prisma.empleado.findFirst({
        where: {
          dni: data.dni,
          empresaId,
          deletedAt: null
        }
      });

      if (existente) {
        throw new ConflictError('El DNI ya está registrado en esta empresa');
      }
    }

    // Convertir fechas a ISO
    if (data.fechaNacimiento) {
      data.fechaNacimiento = new Date(data.fechaNacimiento);
    }
    if (data.fechaIngreso) {
      data.fechaIngreso = new Date(data.fechaIngreso);
    }
    if (data.fechaSalida) {
      data.fechaSalida = new Date(data.fechaSalida);
    }

    const empleado = await prisma.empleado.create({
      data,
      include: {
        area: true,
        puesto: true,
        usuario: {
          select: {
            id: true,
            email: true,
            nombre: true,
            apellido: true
          }
        }
      }
    });

    return empleado;
  }

  /**
   * Listar empleados
   */
  async findAll(empresaId = null, filters = {}) {
    const where = { deletedAt: null };

    // Filtrar por empresa
    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    if (filters.estado !== undefined) {
      where.estado = filters.estado;
    }

    if (filters.estadoDetallado) {
      where.estadoDetallado = filters.estadoDetallado;
    }

    if (filters.areaId) {
      where.areaId = parseInt(filters.areaId);
    }

    if (filters.puestoId) {
      where.puestoId = parseInt(filters.puestoId);
    }

    if (filters.search) {
      where.OR = [
        { nombres: { contains: filters.search, mode: 'insensitive' } },
        { apellidos: { contains: filters.search, mode: 'insensitive' } },
        { dni: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    const empleados = await prisma.empleado.findMany({
      where,
      include: {
        area: {
          select: {
            id: true,
            nombre: true
          }
        },
        puesto: {
          select: {
            id: true,
            nombre: true
          }
        },
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        },
        _count: {
          select: {
            contratos: true,
            documentos: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return empleados;
  }

  /**
   * Obtener empleado por ID
   */
  async findById(id, empresaId = null) {
    const where = { id, deletedAt: null };

    if (empresaId !== null) {
      where.empresaId = empresaId;
    }

    const empleado = await prisma.empleado.findFirst({
      where,
      include: {
        area: true,
        puesto: true,
        empresa: {
          select: {
            id: true,
            nombre: true,
            ruc: true
          }
        },
        usuario: {
          select: {
            id: true,
            email: true,
            nombre: true,
            apellido: true,
            estado: true
          }
        },
        contratos: {
          orderBy: { fechaInicio: 'desc' }
        },
        documentos: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!empleado) {
      throw new NotFoundError('Empleado no encontrado');
    }

    return empleado;
  }

  /**
   * Actualizar empleado
   */
  async update(id, data, empresaId = null) {
    await this.findById(id, empresaId);

    // Si se actualiza el DNI, verificar unicidad
    if (data.dni) {
      const existente = await prisma.empleado.findFirst({
        where: {
          dni: data.dni,
          empresaId: empresaId || undefined,
          NOT: { id },
          deletedAt: null
        }
      });

      if (existente) {
        throw new ConflictError('El DNI ya está registrado');
      }
    }

    // Convertir fechas
    if (data.fechaNacimiento) {
      data.fechaNacimiento = new Date(data.fechaNacimiento);
    }
    if (data.fechaIngreso) {
      data.fechaIngreso = new Date(data.fechaIngreso);
    }
    if (data.fechaSalida) {
      data.fechaSalida = new Date(data.fechaSalida);
    }

    const empleado = await prisma.empleado.update({
      where: { id },
      data,
      include: {
        area: true,
        puesto: true,
        usuario: {
          select: {
            id: true,
            email: true
          }
        }
      }
    });

    return empleado;
  }

  /**
   * Eliminar empleado (soft delete)
   */
  async delete(id, empresaId = null) {
    await this.findById(id, empresaId);

    await prisma.empleado.update({
      where: { id },
      data: { 
        deletedAt: new Date(),
        estado: false
      }
    });

    return true;
  }

  /**
   * Obtener contratos de un empleado
   */
  async getContratos(id, empresaId = null) {
    await this.findById(id, empresaId);

    const contratos = await prisma.contrato.findMany({
      where: { empleadoId: id },
      orderBy: { fechaInicio: 'desc' }
    });

    return contratos;
  }

  /**
   * Obtener documentos de un empleado
   */
  async getDocumentos(id, empresaId = null) {
    await this.findById(id, empresaId);

    const documentos = await prisma.documento.findMany({
      where: { empleadoId: id },
      orderBy: { createdAt: 'desc' }
    });

    return documentos;
  }
}

export default new EmpleadoService();