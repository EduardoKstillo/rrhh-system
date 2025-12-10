import { prisma } from '../config/database.js';
import { NotFoundError } from '../utils/errors.js';

class DocumentoService {
  /**
   * Crear documento
   */
  async create(data, empresaId) {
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

    const documento = await prisma.documento.create({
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

    return documento;
  }

  /**
   * Listar documentos
   */
  async findAll(empresaId = null, filters = {}) {
    const where = {};

    if (filters.empleadoId) {
      where.empleadoId = parseInt(filters.empleadoId);
      
      // Verificar que el empleado pertenece a la empresa
      if (empresaId !== null) {
        const empleado = await prisma.empleado.findFirst({
          where: {
            id: where.empleadoId,
            empresaId
          }
        });

        if (!empleado) {
          throw new NotFoundError('Empleado no encontrado');
        }
      }
    }

    if (filters.tipo) {
      where.tipo = filters.tipo;
    }

    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: 'insensitive' } },
        { descripcion: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    const documentos = await prisma.documento.findMany({
      where,
      include: {
        empleado: {
          select: {
            id: true,
            nombres: true,
            apellidos: true,
            empresaId: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Filtrar por empresa si es necesario
    if (empresaId !== null) {
      return documentos.filter(d => d.empleado.empresaId === empresaId);
    }

    return documentos;
  }

  /**
   * Obtener documento por ID
   */
  async findById(id, empresaId = null) {
    const documento = await prisma.documento.findUnique({
      where: { id },
      include: {
        empleado: {
          select: {
            id: true,
            nombres: true,
            apellidos: true,
            empresaId: true
          }
        }
      }
    });

    if (!documento) {
      throw new NotFoundError('Documento no encontrado');
    }

    // Verificar pertenencia a la empresa
    if (empresaId !== null && documento.empleado.empresaId !== empresaId) {
      throw new NotFoundError('Documento no encontrado');
    }

    return documento;
  }

  /**
   * Actualizar documento
   */
  async update(id, data, empresaId = null) {
    await this.findById(id, empresaId);

    const documento = await prisma.documento.update({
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

    return documento;
  }

  /**
   * Eliminar documento
   */
  async delete(id, empresaId = null) {
    await this.findById(id, empresaId);

    await prisma.documento.delete({
      where: { id }
    });

    return true;
  }

  /**
   * Obtener documentos por empleado
   */
  async findByEmpleado(empleadoId, empresaId = null) {
    // Verificar que el empleado existe y pertenece a la empresa
    const empleado = await prisma.empleado.findFirst({
      where: {
        id: empleadoId,
        ...(empresaId !== null && { empresaId }),
        deletedAt: null
      }
    });

    if (!empleado) {
      throw new NotFoundError('Empleado no encontrado');
    }

    const documentos = await prisma.documento.findMany({
      where: { empleadoId },
      orderBy: { createdAt: 'desc' }
    });

    return documentos;
  }
}

export default new DocumentoService();