import empresaService from '../services/empresa.service.js';
import response from '../utils/response.js';

class EmpresaController {
  /**
   * Crear empresa
   */
  async create(req, res, next) {
    try {
      const empresa = await empresaService.create(req.body);

      return response.created(res, empresa, 'Empresa creada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar empresas
   */
  async findAll(req, res, next) {
    try {
      const filters = {
        activo: req.query.activo,
        search: req.query.search
      };

      const empresas = await empresaService.findAll(filters);

      return response.success(res, empresas);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener empresa por ID
   */
  async findById(req, res, next) {
    try {
      const { id } = req.params;

      const empresa = await empresaService.findById(parseInt(id));

      return response.success(res, empresa);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar empresa
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;

      const empresa = await empresaService.update(parseInt(id), req.body);

      return response.success(res, empresa, 'Empresa actualizada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar empresa
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;

      await empresaService.delete(parseInt(id));

      return response.success(res, null, 'Empresa eliminada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener estadísticas de la empresa
   */
  async getStats(req, res, next) {
    try {
      const { id } = req.params;

      const stats = await empresaService.getStats(parseInt(id));

      return response.success(res, stats);
    } catch (error) {
      next(error);
    }
  }
}

export default new EmpresaController();