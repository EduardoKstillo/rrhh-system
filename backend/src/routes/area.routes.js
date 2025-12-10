import express from 'express';
const router = express.Router();
import areaController from '../controllers/area.controller.js';
import { authenticate, requirePermission } from '../middlewares/auth.middleware.js';
import { 
  createAreaValidator, 
  updateAreaValidator, 
  areaIdValidator 
} from '../validators/area.validator.js';

/**
 * Todas las rutas requieren autenticación
 */
router.use(authenticate);

/**
 * @route   POST /api/areas
 * @desc    Crear área
 * @access  Private (permiso: area.crear)
 */
router.post('/', requirePermission('area.crear'), createAreaValidator, areaController.create);

/**
 * @route   GET /api/areas
 * @desc    Listar áreas
 * @access  Private (permiso: area.ver)
 */
router.get('/', requirePermission('area.ver'), areaController.findAll);

/**
 * @route   GET /api/areas/:id
 * @desc    Obtener área por ID
 * @access  Private (permiso: area.ver)
 */
router.get('/:id', requirePermission('area.ver'), areaIdValidator, areaController.findById);

/**
 * @route   PUT /api/areas/:id
 * @desc    Actualizar área
 * @access  Private (permiso: area.editar)
 */
router.put('/:id', requirePermission('area.editar'), updateAreaValidator, areaController.update);

/**
 * @route   DELETE /api/areas/:id
 * @desc    Eliminar área
 * @access  Private (permiso: area.eliminar)
 */
router.delete('/:id', requirePermission('area.eliminar'), areaIdValidator, areaController.delete);

/**
 * @route   GET /api/areas/:id/empleados
 * @desc    Obtener empleados de un área
 * @access  Private (permiso: empleado.ver)
 */
router.get('/:id/empleados', requirePermission('empleado.ver'), areaIdValidator, areaController.getEmpleados);

export default router;