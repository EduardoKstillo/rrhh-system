import express from 'express';
import usuarioController from '../controllers/usuario.controller.js';
import { authenticate, requirePermission } from '../middlewares/auth.middleware.js';
import { 
  createUsuarioValidator, 
  updateUsuarioValidator, 
  assignRolesValidator,
  usuarioIdValidator 
} from '../validators/usuario.validator.js';

const router = express.Router();

/**
 * Todas las rutas requieren autenticación
 */
router.use(authenticate);

/**
 * @route   POST /api/usuarios
 * @desc    Crear usuario
 * @access  Private (permiso: usuario.crear)
 */
router.post('/', requirePermission('usuario.crear'), createUsuarioValidator, usuarioController.create);

/**
 * @route   GET /api/usuarios
 * @desc    Listar usuarios
 * @access  Private (permiso: usuario.ver)
 */
router.get('/', requirePermission('usuario.ver'), usuarioController.findAll);

/**
 * @route   GET /api/usuarios/:id
 * @desc    Obtener usuario por ID
 * @access  Private (permiso: usuario.ver)
 */
router.get('/:id', requirePermission('usuario.ver'), usuarioIdValidator, usuarioController.findById);

/**
 * @route   PUT /api/usuarios/:id
 * @desc    Actualizar usuario
 * @access  Private (permiso: usuario.editar)
 */
router.put('/:id', requirePermission('usuario.editar'), updateUsuarioValidator, usuarioController.update);

/**
 * @route   DELETE /api/usuarios/:id
 * @desc    Eliminar usuario
 * @access  Private (permiso: usuario.eliminar)
 */
router.delete('/:id', requirePermission('usuario.eliminar'), usuarioIdValidator, usuarioController.delete);

/**
 * @route   GET /api/usuarios/:id/empresas
 * @desc    Listar empresas de un usuario
 * @access  Private (permiso: usuario.ver)
 */
router.get('/:id/empresas', requirePermission('usuario.ver'), usuarioIdValidator, usuarioController.getEmpresas);

/**
 * @route   POST /api/usuarios/:id/empresas
 * @desc    Agregar empresa a usuario
 * @access  Private (permiso: usuario.editar)
 */
router.post('/:id/empresas', requirePermission('usuario.editar'), usuarioController.addEmpresa);

/**
 * @route   DELETE /api/usuarios/:id/empresas/:empresaId
 * @desc    Remover empresa de usuario
 * @access  Private (permiso: usuario.editar)
 */
router.delete('/:id/empresas/:empresaId', requirePermission('usuario.editar'), usuarioController.removeEmpresa);

/**
 * @route   POST /api/usuarios/:id/roles
 * @desc    Asignar roles a usuario en una empresa
 * @access  Private (permiso: rol.asignar)
 */
router.post('/:id/roles', requirePermission('rol.asignar'), assignRolesValidator, usuarioController.assignRoles);

/**
 * @route   POST /api/usuarios/:id/permisos
 * @desc    Asignar permisos extra a usuario
 * @access  Private (permiso: rol.asignar)
 */
router.post('/:id/permisos', requirePermission('rol.asignar'), usuarioController.assignExtraPermissions);

export default router;