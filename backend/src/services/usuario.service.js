import { prisma } from '../config/database.js';
import { hashPassword } from '../utils/password.js';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/errors.js';

class UsuarioService {
  /**
   * Crear usuario con asignación a una o varias empresas
   */
  async create(data, empresasIds = [], esSuperAdmin = false) {
    const { password, roles = [], ...userData } = data;

    // Verificar email único global
    const existente = await prisma.usuario.findFirst({
      where: {
        email: userData.email,
        deletedAt: null
      }
    });

    if (existente) {
      throw new ConflictError('El email ya está registrado en el sistema');
    }

    // Hashear contraseña
    const passwordHash = await hashPassword(password);

    // Crear usuario
    const usuario = await prisma.usuario.create({
      data: {
        ...userData,
        passwordHash
      }
    });

    // Si es SuperAdmin, asignar rol global
    if (esSuperAdmin) {
      const rolSuperAdmin = await prisma.rol.findFirst({
        where: {
          nombre: 'SUPERADMIN',
          sistema: true,
          empresaId: null
        }
      });

      if (rolSuperAdmin) {
        await prisma.usuarioRolGlobal.create({
          data: {
            usuarioId: usuario.id,
            rolId: rolSuperAdmin.id
          }
        });
      }
    } else {
      // Usuario normal: asignar a empresas
      if (empresasIds.length === 0) {
        throw new ConflictError('Debe asignar al menos una empresa al usuario');
      }

      // Crear relaciones con empresas
      for (const empresaId of empresasIds) {
        await prisma.usuarioEmpresa.create({
          data: {
            usuarioId: usuario.id,
            empresaId
          }
        });
      }
    }

    // Devolver usuario con empresas
    return await this.findById(usuario.id);
  }

  /**
   * Listar usuarios (filtrado por empresa si se proporciona)
   */
  async findAll(empresaId = null, filters = {}) {
    const where = { deletedAt: null };

    // Si se proporciona empresaId, filtrar usuarios de esa empresa
    if (empresaId !== null) {
      where.empresas = {
        some: {
          empresaId,
          activo: true
        }
      };
    }

    if (filters.estado !== undefined) {
      where.estado = filters.estado;
    }

    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: 'insensitive' } },
        { apellido: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    const usuarios = await prisma.usuario.findMany({
      where,
      include: {
        empresas: {
          where: empresaId ? { empresaId } : {},
          include: {
            empresa: {
              select: {
                id: true,
                nombre: true
              }
            },
            roles: {
              include: {
                rol: {
                  select: {
                    id: true,
                    nombre: true,
                    descripcion: true
                  }
                }
              }
            }
          }
        },
        rolesGlobales: {
          include: {
            rol: {
              select: {
                id: true,
                nombre: true,
                descripcion: true
              }
            }
          }
        },
        empleado: {
          select: {
            id: true,
            nombres: true,
            apellidos: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // No devolver passwords
    return usuarios.map(u => {
      const { passwordHash, ...usuarioSinPassword } = u;
      return {
        ...usuarioSinPassword,
        esSuperAdmin: u.rolesGlobales.some(r => r.rol.nombre === 'SUPERADMIN'),
        cantidadEmpresas: u.empresas.length
      };
    });
  }

  /**
   * Obtener usuario por ID
   */
  async findById(id) {
    const usuario = await prisma.usuario.findFirst({
      where: { 
        id, 
        deletedAt: null 
      },
      include: {
        empresas: {
          include: {
            empresa: {
              select: {
                id: true,
                nombre: true,
                ruc: true,
                activo: true
              }
            },
            roles: {
              include: {
                rol: {
                  select: {
                    id: true,
                    nombre: true,
                    descripcion: true
                  }
                }
              }
            }
          }
        },
        rolesGlobales: {
          include: {
            rol: {
              select: {
                id: true,
                nombre: true,
                descripcion: true
              }
            }
          }
        },
        permisosExtra: {
          include: {
            permiso: true
          }
        },
        empleado: true
      }
    });

    if (!usuario) {
      throw new NotFoundError('Usuario no encontrado');
    }

    const { passwordHash, ...usuarioSinPassword } = usuario;
    return {
      ...usuarioSinPassword,
      esSuperAdmin: usuario.rolesGlobales.some(r => r.rol.nombre === 'SUPERADMIN')
    };
  }

  /**
   * Actualizar usuario
   */
  async update(id, data) {
    await this.findById(id);

    // Si se actualiza el email, verificar unicidad global
    if (data.email) {
      const existente = await prisma.usuario.findFirst({
        where: {
          email: data.email,
          NOT: { id },
          deletedAt: null
        }
      });

      if (existente) {
        throw new ConflictError('El email ya está registrado');
      }
    }

    const usuario = await prisma.usuario.update({
      where: { id },
      data,
      include: {
        empresas: {
          include: {
            empresa: {
              select: {
                id: true,
                nombre: true
              }
            }
          }
        }
      }
    });

    const { passwordHash, ...usuarioSinPassword } = usuario;
    return usuarioSinPassword;
  }

  /**
   * Eliminar usuario (soft delete)
   */
  async delete(id) {
    await this.findById(id);

    await prisma.usuario.update({
      where: { id },
      data: { 
        deletedAt: new Date(),
        estado: false
      }
    });

    return true;
  }

  /**
   * Agregar empresa a un usuario
   */
  async addEmpresaToUsuario(usuarioId, empresaId) {
    const usuario = await this.findById(usuarioId);

    // Verificar que no sea SuperAdmin
    if (usuario.esSuperAdmin) {
      throw new ForbiddenError('No se pueden asignar empresas a un SuperAdmin');
    }

    // Verificar que la empresa existe
    const empresa = await prisma.empresa.findUnique({
      where: { id: empresaId }
    });

    if (!empresa) {
      throw new NotFoundError('Empresa no encontrada');
    }

    // Verificar que no esté ya asignado
    const yaAsignado = await prisma.usuarioEmpresa.findFirst({
      where: {
        usuarioId,
        empresaId
      }
    });

    if (yaAsignado) {
      throw new ConflictError('El usuario ya tiene acceso a esta empresa');
    }

    // Crear relación
    await prisma.usuarioEmpresa.create({
      data: {
        usuarioId,
        empresaId
      }
    });

    return await this.findById(usuarioId);
  }

  /**
   * Remover empresa de un usuario
   */
  async removeEmpresaFromUsuario(usuarioId, empresaId) {
    const usuario = await this.findById(usuarioId);

    // Verificar que tenga más de una empresa
    if (usuario.empresas.length <= 1) {
      throw new ConflictError('El usuario debe tener al menos una empresa asignada');
    }

    // Buscar relación
    const usuarioEmpresa = await prisma.usuarioEmpresa.findFirst({
      where: {
        usuarioId,
        empresaId
      }
    });

    if (!usuarioEmpresa) {
      throw new NotFoundError('El usuario no tiene acceso a esta empresa');
    }

    // Eliminar relación (esto también eliminará los roles por cascade)
    await prisma.usuarioEmpresa.delete({
      where: { id: usuarioEmpresa.id }
    });

    return await this.findById(usuarioId);
  }

  /**
   * Asignar roles a usuario en una empresa específica
   */
  async assignRolesInEmpresa(usuarioId, empresaId, rolesIds) {
    const usuario = await this.findById(usuarioId);

    // Buscar relación usuario-empresa
    const usuarioEmpresa = await prisma.usuarioEmpresa.findFirst({
      where: {
        usuarioId,
        empresaId
      }
    });

    if (!usuarioEmpresa) {
      throw new NotFoundError('El usuario no tiene acceso a esta empresa');
    }

    // Validar que los roles existan y pertenezcan a la empresa correcta
    const roles = await prisma.rol.findMany({
      where: {
        id: { in: rolesIds },
        OR: [
          { empresaId },
          { empresaId: null, sistema: true } // Roles globales
        ]
      }
    });

    if (roles.length !== rolesIds.length) {
      throw new NotFoundError('Uno o más roles no existen o no son accesibles');
    }

    // Eliminar roles actuales de esta empresa
    await prisma.usuarioRol.deleteMany({
      where: { usuarioEmpresaId: usuarioEmpresa.id }
    });

    // Asignar nuevos roles
    await prisma.usuarioRol.createMany({
      data: rolesIds.map(rolId => ({
        usuarioEmpresaId: usuarioEmpresa.id,
        rolId
      }))
    });

    return await this.findById(usuarioId);
  }

  /**
   * Asignar permisos extra a un usuario (globales, no por empresa)
   */
  async assignExtraPermissions(usuarioId, permisosIds) {
    await this.findById(usuarioId);

    // Validar que los permisos existan
    const permisos = await prisma.permiso.findMany({
      where: {
        id: { in: permisosIds }
      }
    });

    if (permisos.length !== permisosIds.length) {
      throw new NotFoundError('Uno o más permisos no existen');
    }

    // Eliminar permisos extra actuales
    await prisma.usuarioPermisoExtra.deleteMany({
      where: { usuarioId }
    });

    // Asignar nuevos permisos
    await prisma.usuarioPermisoExtra.createMany({
      data: permisosIds.map(permisoId => ({
        usuarioId,
        permisoId
      }))
    });

    return await this.findById(usuarioId);
  }

  /**
   * Listar empresas de un usuario
   */
  async getEmpresasUsuario(usuarioId) {
    const usuario = await this.findById(usuarioId);
    return usuario.empresas;
  }
}

export default new UsuarioService();