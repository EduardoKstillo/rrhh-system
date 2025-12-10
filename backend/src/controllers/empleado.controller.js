import empleadoService from '../services/empleado.service.js';
import response from '../utils/response.js';

class EmpleadoController {
  /**
   * Crear empleado
   */
  async create(req, res, next) {
    try {
      const empleado = await empleadoService.create(req.body, req.empresaId);

      return response.created(res, empleado, 'Empleado creado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar empleados
   */
  async findAll(req, res, next) {
    try {
      const filters = {
        estado: req.query.estado,
        estadoDetallado: req.query.estadoDetallado,
        areaId: req.query.areaId,
        puestoId: req.query.puestoId,
        search: req.query.search
      };

      const empleados = await empleadoService.findAll(req.empresaId, filters);

      return response.success(res, empleados);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener empleado por ID
   */
  async findById(req, res, next) {
    try {
      const { id } = req.params;

      const empleado = await empleadoService.findById(parseInt(id), req.empresaId);

      return response.success(res, empleado);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar empleado
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;

      const empleado = await empleadoService.update(parseInt(id), req.body, req.empresaId);

      return response.success(res, empleado, 'Empleado actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar empleado
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;

      await empleadoService.delete(parseInt(id), req.empresaId);

      return response.success(res, null, 'Empleado eliminado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener contratos de un empleado
   */
  async getContratos(req, res, next) {
    try {
      const { id } = req.params;

      const contratos = await empleadoService.getContratos(parseInt(id), req.empresaId);

      return response.success(res, contratos);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener documentos de un empleado
   */
  async getDocumentos(req, res, next) {
    try {
      const { id } = req.params;

      const documentos = await empleadoService.getDocumentos(parseInt(id), req.empresaId);

      return response.success(res, documentos);
    } catch (error) {
      next(error);
    }
  }
}

export default new EmpleadoController();