import permisoService from '../services/permiso.service.js';
import response from '../utils/response.js';

class PermisoController {
  /**
   * Crear permiso
   */
  async create(req, res, next) {
    try {
      const permiso = await permisoService.create(req.body, req.empresaId, req.user.esSuperAdmin);

      return response.created(res, permiso, 'Permiso creado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar permisos
   */
  async findAll(req, res, next) {
    try {
      const filters = {
        modulo: req.query.modulo,
        search: req.query.search
      };

      const permisos = await permisoService.findAll(req.empresaId, filters);

      return response.success(res, permisos);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar permisos agrupados por módulo
   */
  async findGroupedByModule(req, res, next) {
    try {
      const permisos = await permisoService.findGroupedByModule(req.empresaId);

      return response.success(res, permisos);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener permiso por ID
   */
  async findById(req, res, next) {
    try {
      const { id } = req.params;

      const permiso = await permisoService.findById(parseInt(id), req.empresaId);

      return response.success(res, permiso);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar permiso
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;

      const permiso = await permisoService.update(parseInt(id), req.body, req.empresaId, req.user.esSuperAdmin);

      return response.success(res, permiso, 'Permiso actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar permiso
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;

      await permisoService.delete(parseInt(id), req.empresaId, req.user.esSuperAdmin);

      return response.success(res, null, 'Permiso eliminado exitosamente');
    } catch (error) {
      next(error);
    }
  }
}

export default new PermisoController();