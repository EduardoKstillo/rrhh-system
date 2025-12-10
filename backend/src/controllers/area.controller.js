import areaService from '../services/area.service.js';
import response from '../utils/response.js';

class AreaController {
  /**
   * Crear área
   */
  async create(req, res, next) {
    try {
      const area = await areaService.create(req.body, req.empresaId);

      return response.created(res, area, 'Área creada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar áreas
   */
  async findAll(req, res, next) {
    try {
      const filters = {
        activo: req.query.activo,
        search: req.query.search
      };

      const areas = await areaService.findAll(req.empresaId, filters);

      return response.success(res, areas);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener área por ID
   */
  async findById(req, res, next) {
    try {
      const { id } = req.params;

      const area = await areaService.findById(parseInt(id), req.empresaId);

      return response.success(res, area);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar área
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;

      const area = await areaService.update(parseInt(id), req.body, req.empresaId);

      return response.success(res, area, 'Área actualizada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar área
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;

      await areaService.delete(parseInt(id), req.empresaId);

      return response.success(res, null, 'Área eliminada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener empleados de un área
   */
  async getEmpleados(req, res, next) {
    try {
      const { id } = req.params;

      const empleados = await areaService.getEmpleados(parseInt(id), req.empresaId);

      return response.success(res, empleados);
    } catch (error) {
      next(error);
    }
  }
}

export default new AreaController();