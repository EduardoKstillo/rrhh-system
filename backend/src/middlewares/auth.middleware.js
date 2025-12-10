import { prisma } from '../config/database.js';
import { verifyToken } from '../utils/jwt.js';
import { UnauthorizedError, ForbiddenError } from '../utils/errors.js';

/**
 * Middleware de autenticación
 * Verifica el token y adjunta el usuario al request
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Token no proporcionado');
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    const usuario = await prisma.usuario.findUnique({
      where: { id: decoded.userId },
      include: {
        roles: {
          include: {
            rol: {
              include: {
                permisos: { include: { permiso: true } }
              }
            }
          }
        },
        permisosExtra: { include: { permiso: true } },
        empresa: { select: { id: true, nombre: true, activo: true } }
      }
    });

    if (!usuario || !usuario.estado || usuario.deletedAt) {
      throw new UnauthorizedError('Usuario inválido o inactivo');
    }

    if (usuario.empresaId && (!usuario.empresa || !usuario.empresa.activo)) {
      throw new UnauthorizedError('Empresa inactiva');
    }

    const esSuperAdmin = usuario.empresaId === null &&
                         usuario.roles.some(ur => ur.rol.nombre === 'SUPERADMIN');

    const permisosDeRoles = usuario.roles.flatMap(ur => 
      ur.rol.permisos.map(rp => rp.permiso.codigo)
    );
    const permisosExtras = usuario.permisosExtra.map(pe => pe.permiso.codigo);
    const todosPermisos = [...new Set([...permisosDeRoles, ...permisosExtras])];

    req.user = {
      id: usuario.id,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      empresaId: usuario.empresaId,
      empresa: usuario.empresa,
      esSuperAdmin,
      roles: usuario.roles.map(ur => ({
        id: ur.rol.id,
        nombre: ur.rol.nombre,
        sistema: ur.rol.sistema
      })),
      permisos: todosPermisos
    };

    req.empresaId = esSuperAdmin 
      ? (req.headers['x-empresa-id'] ? parseInt(req.headers['x-empresa-id']) : null)
      : usuario.empresaId;

    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      next(error);
    } else {
      next(new UnauthorizedError('Error de autenticación'));
    }
  }
};

/**
 * Middleware para requerir SuperAdmin
 */
export const requireSuperAdmin = (req, res, next) => {
  if (!req.user?.esSuperAdmin) {
    return next(new ForbiddenError('Se requieren privilegios de SuperAdmin'));
  }
  next();
};

/**
 * Middleware para requerir permiso específico
 */
export const requirePermission = (permiso) => (req, res, next) => {
  if (req.user?.esSuperAdmin) return next();

  if (!req.user?.permisos.includes(permiso)) {
    return next(new ForbiddenError(`Permiso requerido: ${permiso}`));
  }

  next();
};

/**
 * Middleware para requerir múltiples permisos (AND)
 */
export const requirePermissions = (...permisos) => (req, res, next) => {
  if (req.user?.esSuperAdmin) return next();

  const tienePermisos = permisos.every(p => req.user?.permisos.includes(p));
  if (!tienePermisos) {
    return next(new ForbiddenError(`Permisos requeridos: ${permisos.join(', ')}`));
  }

  next();
};

/**
 * Middleware para requerir al menos uno de varios permisos (OR)
 */
export const requireAnyPermission = (...permisos) => (req, res, next) => {
  if (req.user?.esSuperAdmin) return next();

  const tieneAlgunPermiso = permisos.some(p => req.user?.permisos.includes(p));
  if (!tieneAlgunPermiso) {
    return next(new ForbiddenError(`Se requiere al menos uno de: ${permisos.join(', ')}`));
  }

  next();
};
