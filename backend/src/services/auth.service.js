import { prisma } from '../config/database.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';
import { UnauthorizedError, NotFoundError } from '../utils/errors.js';

class AuthService {
  /**
   * Login de usuario con soporte multi-empresa
   */
  async login(email, password) {
    // Buscar usuario por email (único global)
    const usuario = await prisma.usuario.findFirst({
      where: { 
        email,
        deletedAt: null
      },
      include: {
        // Empresas a las que tiene acceso
        empresas: {
          where: { activo: true },
          include: {
            empresa: {
              select: {
                id: true,
                nombre: true,
                ruc: true,
                logo: true,
                activo: true
              }
            },
            roles: {
              include: {
                rol: {
                  select: {
                    id: true,
                    nombre: true,
                    descripcion: true,
                    sistema: true
                  }
                }
              }
            }
          }
        },
        // Roles globales (para SuperAdmin)
        rolesGlobales: {
          include: {
            rol: {
              select: {
                id: true,
                nombre: true,
                descripcion: true,
                sistema: true
              }
            }
          }
        }
      }
    });

    if (!usuario) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    // Verificar que el usuario esté activo
    if (!usuario.estado) {
      throw new UnauthorizedError('Usuario inactivo');
    }

    // Verificar contraseña
    const passwordMatch = await comparePassword(password, usuario.passwordHash);
    if (!passwordMatch) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    // Determinar si es SuperAdmin
    const esSuperAdmin = usuario.rolesGlobales.some(ur => ur.rol.nombre === 'SUPERADMIN');

    // Validar que tenga acceso a al menos una empresa O sea SuperAdmin
    if (!esSuperAdmin && usuario.empresas.length === 0) {
      throw new UnauthorizedError('Usuario sin empresas asignadas. Contacte al administrador.');
    }

    // Preparar lista de empresas disponibles
    const empresasDisponibles = usuario.empresas.map(ue => ({
      id: ue.empresa.id,
      nombre: ue.empresa.nombre,
      ruc: ue.empresa.ruc,
      logo: ue.empresa.logo,
      roles: ue.roles.map(r => ({
        id: r.rol.id,
        nombre: r.rol.nombre,
        descripcion: r.rol.descripcion
      }))
    }));

    // Empresa por defecto (primera disponible si no es SuperAdmin)
    const empresaDefault = !esSuperAdmin && empresasDisponibles.length > 0 
      ? empresasDisponibles[0].id 
      : null;

    // Generar token
    const token = generateToken({
      userId: usuario.id,
      email: usuario.email,
      esSuperAdmin,
      empresaDefault
    });

    // Registrar log de acceso
    await prisma.logAcceso.create({
      data: {
        usuarioId: usuario.id,
        empresaId: empresaDefault,
        accion: 'LOGIN',
        resultado: 'success'
      }
    });

    return {
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        esSuperAdmin,
        empresasDisponibles,
        empresaDefault,
        rolesGlobales: esSuperAdmin ? usuario.rolesGlobales.map(ur => ({
          id: ur.rol.id,
          nombre: ur.rol.nombre,
          descripcion: ur.rol.descripcion
        })) : []
      }
    };
  }

  /**
   * Cambiar contraseña
   */
  async changePassword(usuarioId, currentPassword, newPassword) {
    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId }
    });

    if (!usuario) {
      throw new NotFoundError('Usuario no encontrado');
    }

    // Verificar contraseña actual
    const passwordMatch = await comparePassword(currentPassword, usuario.passwordHash);
    if (!passwordMatch) {
      throw new UnauthorizedError('Contraseña actual incorrecta');
    }

    // Hashear nueva contraseña
    const newPasswordHash = await hashPassword(newPassword);

    // Actualizar contraseña
    await prisma.usuario.update({
      where: { id: usuarioId },
      data: { passwordHash: newPasswordHash }
    });

    // Registrar log
    await prisma.logAcceso.create({
      data: {
        usuarioId: usuarioId,
        accion: 'CHANGE_PASSWORD',
        resultado: 'success'
      }
    });

    return true;
  }

  /**
   * Obtener perfil del usuario autenticado con todas sus empresas
   */
  async getProfile(usuarioId) {
    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
      include: {
        empresas: {
          where: { activo: true },
          include: {
            empresa: {
              select: {
                id: true,
                nombre: true,
                ruc: true,
                logo: true,
                direccion: true,
                telefono: true,
                email: true
              }
            },
            roles: {
              include: {
                rol: {
                  include: {
                    permisos: {
                      include: {
                        permiso: true
                      }
                    }
                  }
                }
              }
            }
          }
        },
        rolesGlobales: {
          include: {
            rol: {
              include: {
                permisos: {
                  include: {
                    permiso: true
                  }
                }
              }
            }
          }
        },
        permisosExtra: {
          include: {
            permiso: true
          }
        },
        empleado: {
          select: {
            id: true,
            nombres: true,
            apellidos: true,
            dni: true,
            telefono: true,
            empresaId: true,
            area: {
              select: {
                id: true,
                nombre: true
              }
            },
            puesto: {
              select: {
                id: true,
                nombre: true
              }
            }
          }
        }
      }
    });

    if (!usuario) {
      throw new NotFoundError('Usuario no encontrado');
    }

    // Determinar si es SuperAdmin
    const esSuperAdmin = usuario.rolesGlobales.some(ur => ur.rol.nombre === 'SUPERADMIN');

    // Preparar empresas con permisos
    const empresasConPermisos = usuario.empresas.map(ue => {
      const permisosEmpresa = ue.roles.flatMap(r => 
        r.rol.permisos.map(rp => rp.permiso)
      );

      // Eliminar duplicados
      const permisosUnicos = permisosEmpresa.filter((permiso, index, self) =>
        index === self.findIndex(p => p.id === permiso.id)
      );

      return {
        id: ue.empresa.id,
        nombre: ue.empresa.nombre,
        ruc: ue.empresa.ruc,
        logo: ue.empresa.logo,
        direccion: ue.empresa.direccion,
        telefono: ue.empresa.telefono,
        email: ue.empresa.email,
        roles: ue.roles.map(r => ({
          id: r.rol.id,
          nombre: r.rol.nombre,
          descripcion: r.rol.descripcion
        })),
        permisos: permisosUnicos.map(p => ({
          id: p.id,
          codigo: p.codigo,
          descripcion: p.descripcion,
          modulo: p.modulo
        }))
      };
    });

    // Permisos globales (si es SuperAdmin)
    let permisosGlobales = [];
    if (esSuperAdmin) {
      const permisosDeRolesGlobales = usuario.rolesGlobales.flatMap(ur => 
        ur.rol.permisos.map(rp => rp.permiso)
      );
      
      const permisosGlobalesUnicos = permisosDeRolesGlobales.filter((permiso, index, self) =>
        index === self.findIndex(p => p.id === permiso.id)
      );

      permisosGlobales = permisosGlobalesUnicos.map(p => ({
        id: p.id,
        codigo: p.codigo,
        descripcion: p.descripcion,
        modulo: p.modulo
      }));
    }

    // Permisos extra
    const permisosExtras = usuario.permisosExtra.map(pe => ({
      id: pe.permiso.id,
      codigo: pe.permiso.codigo,
      descripcion: pe.permiso.descripcion,
      modulo: pe.permiso.modulo
    }));

    return {
      id: usuario.id,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      estado: usuario.estado,
      esSuperAdmin,
      empresas: empresasConPermisos,
      rolesGlobales: usuario.rolesGlobales.map(ur => ({
        id: ur.rol.id,
        nombre: ur.rol.nombre,
        descripcion: ur.rol.descripcion
      })),
      permisosGlobales,
      permisosExtra: permisosExtras,
      empleado: usuario.empleado,
      createdAt: usuario.createdAt
    };
  }

  /**
   * Cambiar empresa activa (sin hacer re-login)
   */
  async switchEmpresa(usuarioId, empresaId) {
    // Verificar que el usuario tenga acceso a la empresa
    const usuarioEmpresa = await prisma.usuarioEmpresa.findFirst({
      where: {
        usuarioId,
        empresaId,
        activo: true
      },
      include: {
        empresa: {
          select: {
            id: true,
            nombre: true,
            activo: true
          }
        }
      }
    });

    if (!usuarioEmpresa) {
      throw new UnauthorizedError('No tienes acceso a esta empresa');
    }

    if (!usuarioEmpresa.empresa.activo) {
      throw new UnauthorizedError('La empresa está inactiva');
    }

    // Registrar cambio de empresa
    await prisma.logAcceso.create({
      data: {
        usuarioId,
        empresaId,
        accion: 'SWITCH_EMPRESA',
        resultado: 'success'
      }
    });

    return {
      empresaId: usuarioEmpresa.empresaId,
      empresaNombre: usuarioEmpresa.empresa.nombre
    };
  }
}

export default new AuthService();