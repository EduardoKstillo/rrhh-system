import documentoService from '../services/documento.service.js';
import response from '../utils/response.js';

class DocumentoController {
  /**
   * Crear documento
   */
  async create(req, res, next) {
    try {
      const documento = await documentoService.create(req.body, req.empresaId);

      return response.created(res, documento, 'Documento creado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar documentos
   */
  async findAll(req, res, next) {
    try {
      const filters = {
        empleadoId: req.query.empleadoId,
        tipo: req.query.tipo,
        search: req.query.search
      };

      const documentos = await documentoService.findAll(req.empresaId, filters);

      return response.success(res, documentos);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener documento por ID
   */
  async findById(req, res, next) {
    try {
      const { id } = req.params;

      const documento = await documentoService.findById(parseInt(id), req.empresaId);

      return response.success(res, documento);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar documento
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;

      const documento = await documentoService.update(parseInt(id), req.body, req.empresaId);

      return response.success(res, documento, 'Documento actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar documento
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;

      await documentoService.delete(parseInt(id), req.empresaId);

      return response.success(res, null, 'Documento eliminado exitosamente');
    } catch (error) {
      next(error);
    }
  }
}

export default new DocumentoController();