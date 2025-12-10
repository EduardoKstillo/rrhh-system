import contratoService from '../services/contrato.service.js';
import * as response from '../utils/response.js';

class ContratoController {
  /**
   * Crear contrato
   */
  async create(req, res, next) {
    try {
      const contrato = await contratoService.create(req.body, req.empresaId);
      return response.created(res, contrato, 'Contrato creado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar contratos
   */
  async findAll(req, res, next) {
    try {
      const filters = {
        activo: req.query.activo,
        tipo: req.query.tipo,
        empleadoId: req.query.empleadoId,
        vigente: req.query.vigente
      };

      const contratos = await contratoService.findAll(req.empresaId, filters);
      return response.success(res, contratos);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener contrato por ID
   */
  async findById(req, res, next) {
    try {
      const { id } = req.params;
      const contrato = await contratoService.findById(parseInt(id), req.empresaId);
      return response.success(res, contrato);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar contrato
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const contrato = await contratoService.update(parseInt(id), req.body, req.empresaId);
      return response.success(res, contrato, 'Contrato actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar contrato
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;
      await contratoService.delete(parseInt(id), req.empresaId);
      return response.success(res, null, 'Contrato eliminado exitosamente');
    } catch (error) {
      next(error);
    }
  }
}

export default new ContratoController();
