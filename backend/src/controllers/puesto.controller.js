import puestoService from '../services/puesto.service.js';
import response from '../utils/response.js';

class PuestoController {
  /**
   * Crear puesto
   */
  async create(req, res, next) {
    try {
      const puesto = await puestoService.create(req.body, req.empresaId);

      return response.created(res, puesto, 'Puesto creado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar puestos
   */
  async findAll(req, res, next) {
    try {
      const filters = {
        activo: req.query.activo,
        areaId: req.query.areaId,
        search: req.query.search
      };

      const puestos = await puestoService.findAll(req.empresaId, filters);

      return response.success(res, puestos);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener puesto por ID
   */
  async findById(req, res, next) {
    try {
      const { id } = req.params;

      const puesto = await puestoService.findById(parseInt(id), req.empresaId);

      return response.success(res, puesto);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar puesto
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;

      const puesto = await puestoService.update(parseInt(id), req.body, req.empresaId);

      return response.success(res, puesto, 'Puesto actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar puesto
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;

      await puestoService.delete(parseInt(id), req.empresaId);

      return response.success(res, null, 'Puesto eliminado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener empleados de un puesto
   */
  async getEmpleados(req, res, next) {
    try {
      const { id } = req.params;

      const empleados = await puestoService.getEmpleados(parseInt(id), req.empresaId);

      return response.success(res, empleados);
    } catch (error) {
      next(error);
    }
  }
}

export default new PuestoController();