import authService from '../services/auth.service.js';
import response from '../utils/response.js';

class AuthController {
  /**
   * Login con soporte multi-empresa
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const result = await authService.login(email, password);

      return response.success(res, result, 'Login exitoso');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener perfil del usuario autenticado con todas sus empresas
   */
  async getProfile(req, res, next) {
    try {
      const profile = await authService.getProfile(req.user.id);

      return response.success(res, profile);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cambiar contraseña
   */
  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;

      await authService.changePassword(req.user.id, currentPassword, newPassword);

      return response.success(res, null, 'Contraseña actualizada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cambiar empresa activa sin hacer re-login
   */
  async switchEmpresa(req, res, next) {
    try {
      const { empresaId } = req.body;

      // Verificar que no sea SuperAdmin (ellos pueden cambiar por header)
      if (req.user.esSuperAdmin) {
        return response.success(
          res, 
          { message: 'SuperAdmin puede cambiar empresa usando el header X-Empresa-Id' }
        );
      }

      const result = await authService.switchEmpresa(req.user.id, parseInt(empresaId));

      return response.success(res, result, 'Empresa cambiada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Logout (placeholder - el token se maneja en el cliente)
   */
  async logout(req, res, next) {
    try {
      return response.success(res, null, 'Logout exitoso');
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();