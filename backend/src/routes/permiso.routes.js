// routes/permiso.routes.js
import express from 'express';
const router = express.Router();

import permisoController from '../controllers/permiso.controller.js';
import { authenticate, requirePermission } from '../middlewares/auth.middleware.js';
import { body, param } from 'express-validator';
import validate from '../middlewares/validate.js';

/**
 * Todas las rutas requieren autenticación
 */
router.use(authenticate);

// Validadores simples
const createPermisoValidator = [
  body('codigo').trim().notEmpty().withMessage('El código es requerido'),
  body('descripcion').optional().trim(),
  body('modulo').optional().trim(),
  validate
];

const permisoIdValidator = [
  param('id').isInt({ min: 1 }).withMessage('ID de permiso inválido'),
  validate
];

/**
 * @route   POST /api/permisos
 * @desc    Crear permiso (solo SuperAdmin para globales)
 * @access  Private
 */
router.post('/', createPermisoValidator, permisoController.create);

/**
 * @route   GET /api/permisos
 * @desc    Listar permisos
 * @access  Private
 */
router.get('/', permisoController.findAll);

/**
 * @route   GET /api/permisos/grouped
 * @desc    Listar permisos agrupados por módulo
 * @access  Private
 */
router.get('/grouped', permisoController.findGroupedByModule);

/**
 * @route   GET /api/permisos/:id
 * @desc    Obtener permiso por ID
 * @access  Private
 */
router.get('/:id', permisoIdValidator, permisoController.findById);

/**
 * @route   PUT /api/permisos/:id
 * @desc    Actualizar permiso
 * @access  Private
 */
router.put('/:id', permisoIdValidator, permisoController.update);

/**
 * @route   DELETE /api/permisos/:id
 * @desc    Eliminar permiso
 * @access  Private
 */
router.delete('/:id', permisoIdValidator, permisoController.delete);

export default router;
