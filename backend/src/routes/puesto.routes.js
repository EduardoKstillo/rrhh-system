// routes/puesto.routes.js
import express from 'express';
const router = express.Router();

import puestoController from '../controllers/puesto.controller.js';
import { authenticate, requirePermission } from '../middlewares/auth.middleware.js';
import { 
  createPuestoValidator, 
  updatePuestoValidator, 
  puestoIdValidator 
} from '../validators/puesto.validator.js';

/**
 * Todas las rutas requieren autenticación
 */
router.use(authenticate);

/**
 * @route   POST /api/puestos
 * @desc    Crear puesto
 * @access  Private (permiso: puesto.crear)
 */
router.post('/', requirePermission('puesto.crear'), createPuestoValidator, puestoController.create);

/**
 * @route   GET /api/puestos
 * @desc    Listar puestos
 * @access  Private (permiso: puesto.ver)
 */
router.get('/', requirePermission('puesto.ver'), puestoController.findAll);

/**
 * @route   GET /api/puestos/:id
 * @desc    Obtener puesto por ID
 * @access  Private (permiso: puesto.ver)
 */
router.get('/:id', requirePermission('puesto.ver'), puestoIdValidator, puestoController.findById);

/**
 * @route   PUT /api/puestos/:id
 * @desc    Actualizar puesto
 * @access  Private (permiso: puesto.editar)
 */
router.put('/:id', requirePermission('puesto.editar'), updatePuestoValidator, puestoController.update);

/**
 * @route   DELETE /api/puestos/:id
 * @desc    Eliminar puesto
 * @access  Private (permiso: puesto.eliminar)
 */
router.delete('/:id', requirePermission('puesto.eliminar'), puestoIdValidator, puestoController.delete);

/**
 * @route   GET /api/puestos/:id/empleados
 * @desc    Obtener empleados de un puesto
 * @access  Private (permiso: empleado.ver)
 */
router.get('/:id/empleados', requirePermission('empleado.ver'), puestoIdValidator, puestoController.getEmpleados);

export default router;
