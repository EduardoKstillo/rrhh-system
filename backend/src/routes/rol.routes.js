// routes/rol.routes.js
import express from 'express';
const router = express.Router();

import rolController from '../controllers/rol.controller.js';
import { authenticate, requirePermission } from '../middlewares/auth.middleware.js';
import { 
  createRolValidator, 
  updateRolValidator, 
  assignPermisosValidator,
  rolIdValidator 
} from '../validators/rol.validator.js';

/**
 * Todas las rutas requieren autenticación
 */
router.use(authenticate);

/**
 * @route   POST /api/roles
 * @desc    Crear rol
 * @access  Private (permiso: rol.crear)
 */
router.post('/', requirePermission('rol.crear'), createRolValidator, rolController.create);

/**
 * @route   GET /api/roles
 * @desc    Listar roles
 * @access  Private (permiso: rol.ver)
 */
router.get('/', requirePermission('rol.ver'), rolController.findAll);

/**
 * @route   GET /api/roles/:id
 * @desc    Obtener rol por ID
 * @access  Private (permiso: rol.ver)
 */
router.get('/:id', requirePermission('rol.ver'), rolIdValidator, rolController.findById);

/**
 * @route   PUT /api/roles/:id
 * @desc    Actualizar rol
 * @access  Private (permiso: rol.editar)
 */
router.put('/:id', requirePermission('rol.editar'), updateRolValidator, rolController.update);

/**
 * @route   DELETE /api/roles/:id
 * @desc    Eliminar rol
 * @access  Private (permiso: rol.eliminar)
 */
router.delete('/:id', requirePermission('rol.eliminar'), rolIdValidator, rolController.delete);

/**
 * @route   POST /api/roles/:id/permisos
 * @desc    Asignar permisos a rol
 * @access  Private (permiso: rol.editar)
 */
router.post('/:id/permisos', requirePermission('rol.editar'), assignPermisosValidator, rolController.assignPermisos);

/**
 * @route   GET /api/roles/:id/permisos
 * @desc    Obtener permisos de un rol
 * @access  Private (permiso: rol.ver)
 */
router.get('/:id/permisos', requirePermission('rol.ver'), rolIdValidator, rolController.getPermisos);

export default router;
