import rolService from '../services/rol.service.js';
import response from '../utils/response.js';

class RolController {
  /**
   * Crear rol
   */
  async create(req, res, next) {
    try {
      const rol = await rolService.create(req.body, req.empresaId, req.user.esSuperAdmin);

      return response.created(res, rol, 'Rol creado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar roles
   */
  async findAll(req, res, next) {
    try {
      const filters = {
        activo: req.query.activo,
        sistema: req.query.sistema,
        search: req.query.search
      };

      const roles = await rolService.findAll(req.empresaId, filters);

      return response.success(res, roles);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener rol por ID
   */
  async findById(req, res, next) {
    try {
      const { id } = req.params;

      const rol = await rolService.findById(parseInt(id), req.empresaId);

      return response.success(res, rol);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar rol
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;

      const rol = await rolService.update(parseInt(id), req.body, req.empresaId, req.user.esSuperAdmin);

      return response.success(res, rol, 'Rol actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar rol
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;

      await rolService.delete(parseInt(id), req.empresaId, req.user.esSuperAdmin);

      return response.success(res, null, 'Rol eliminado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Asignar permisos a rol
   */
  async assignPermisos(req, res, next) {
    try {
      const { id } = req.params;
      const { permisos } = req.body;

      const rol = await rolService.assignPermisos(parseInt(id), permisos, req.empresaId, req.user.esSuperAdmin);

      return response.success(res, rol, 'Permisos asignados exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener permisos de un rol
   */
  async getPermisos(req, res, next) {
    try {
      const { id } = req.params;

      const permisos = await rolService.getPermisos(parseInt(id), req.empresaId);

      return response.success(res, permisos);
    } catch (error) {
      next(error);
    }
  }
}

export default new RolController();