// middlewares/tenant.middleware.js
import { ForbiddenError } from '../utils/errors.js';

/**
 * Middleware para asegurar aislamiento de datos por tenant (empresa)
 * Valida que el recurso pertenece a la empresa del usuario
 */
export const ensureTenantAccess = (resourceEmpresaId) => {
  return (req, res, next) => {
    // SuperAdmin puede acceder a cualquier empresa
    if (req.user?.esSuperAdmin) {
      return next();
    }

    // Usuario normal debe estar en la misma empresa
    if (req.empresaId !== resourceEmpresaId) {
      throw new ForbiddenError('No tienes acceso a este recurso');
    }

    next();
  };
};

/**
 * Agregar filtro de empresa automáticamente a las queries
 */
export const addTenantFilter = (req, res, next) => {
  // Si no es SuperAdmin, agregar filtro de empresa
  if (!req.user?.esSuperAdmin && req.empresaId) {
    req.tenantFilter = { empresaId: req.empresaId };
  } else if (req.empresaId) {
    // SuperAdmin con empresa específica en header
    req.tenantFilter = { empresaId: req.empresaId };
  } else {
    // SuperAdmin sin filtro
    req.tenantFilter = {};
  }

  next();
};
