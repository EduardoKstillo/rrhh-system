import usuarioService from '../services/usuario.service.js';
import response from '../utils/response.js';

class UsuarioController {
  /**
   * Crear usuario con asignación a empresas
   */
  async create(req, res, next) {
    try {
      const { empresasIds, ...userData } = req.body;

      // Determinar si es creación de SuperAdmin
      const esSuperAdmin = req.user?.esSuperAdmin && userData.esSuperAdmin === true;

      // Si no es SuperAdmin, asignar a empresa actual o empresas especificadas
      let empresas = [];
      if (!esSuperAdmin) {
        if (empresasIds && empresasIds.length > 0) {
          empresas = empresasIds;
        } else if (req.empresaId) {
          empresas = [req.empresaId];
        } else {
          return response.badRequest(res, 'Debe especificar al menos una empresa');
        }
      }

      const usuario = await usuarioService.create(userData, empresas, esSuperAdmin);

      return response.created(res, usuario, 'Usuario creado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar usuarios (filtrado por empresa si corresponde)
   */
  async findAll(req, res, next) {
    try {
      const filters = {
        estado: req.query.estado,
        search: req.query.search
      };

      // SuperAdmin puede ver todos, usuarios normales solo de su empresa
      const empresaFiltro = req.user.esSuperAdmin ? null : req.empresaId;

      const usuarios = await usuarioService.findAll(empresaFiltro, filters);

      return response.success(res, usuarios);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener usuario por ID
   */
  async findById(req, res, next) {
    try {
      const { id } = req.params;

      const usuario = await usuarioService.findById(parseInt(id));

      return response.success(res, usuario);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar usuario
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;

      const usuario = await usuarioService.update(parseInt(id), req.body);

      return response.success(res, usuario, 'Usuario actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar usuario
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;

      await usuarioService.delete(parseInt(id));

      return response.success(res, null, 'Usuario eliminado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Agregar empresa a usuario
   */
  async addEmpresa(req, res, next) {
    try {
      const { id } = req.params;
      const { empresaId } = req.body;

      const usuario = await usuarioService.addEmpresaToUsuario(
        parseInt(id), 
        parseInt(empresaId)
      );

      return response.success(res, usuario, 'Empresa agregada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Remover empresa de usuario
   */
  async removeEmpresa(req, res, next) {
    try {
      const { id, empresaId } = req.params;

      const usuario = await usuarioService.removeEmpresaFromUsuario(
        parseInt(id), 
        parseInt(empresaId)
      );

      return response.success(res, usuario, 'Empresa removida exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Asignar roles a usuario en una empresa específica
   */
  async assignRoles(req, res, next) {
    try {
      const { id } = req.params;
      const { empresaId, roles } = req.body;

      // Si no especifica empresa, usar la empresa activa del contexto
      const empresaTarget = empresaId ? parseInt(empresaId) : req.empresaId;

      if (!empresaTarget) {
        return response.badRequest(res, 'Debe especificar una empresa');
      }

      const usuario = await usuarioService.assignRolesInEmpresa(
        parseInt(id), 
        empresaTarget, 
        roles
      );

      return response.success(res, usuario, 'Roles asignados exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Asignar permisos extra a usuario
   */
  async assignExtraPermissions(req, res, next) {
    try {
      const { id } = req.params;
      const { permisos } = req.body;

      const usuario = await usuarioService.assignExtraPermissions(
        parseInt(id), 
        permisos
      );

      return response.success(res, usuario, 'Permisos asignados exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Listar empresas de un usuario
   */
  async getEmpresas(req, res, next) {
    try {
      const { id } = req.params;

      const empresas = await usuarioService.getEmpresasUsuario(parseInt(id));

      return response.success(res, empresas);
    } catch (error) {
      next(error);
    }
  }
}

export default new UsuarioController();