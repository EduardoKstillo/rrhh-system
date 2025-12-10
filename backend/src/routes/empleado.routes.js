import express from 'express';
const router = express.Router();
import empleadoController from '../controllers/empleado.controller.js';
import { authenticate, requirePermission } from '../middlewares/auth.middleware.js';
import { 
  createEmpleadoValidator, 
  updateEmpleadoValidator, 
  empleadoIdValidator 
} from '../validators/empleado.validator.js';

/**
 * Todas las rutas requieren autenticación
 */
router.use(authenticate);

/**
 * @route   POST /api/empleados
 * @desc    Crear empleado
 * @access  Private (permiso: empleado.crear)
 */
router.post('/', requirePermission('empleado.crear'), createEmpleadoValidator, empleadoController.create);

/**
 * @route   GET /api/empleados
 * @desc    Listar empleados
 * @access  Private (permiso: empleado.ver)
 */
router.get('/', requirePermission('empleado.ver'), empleadoController.findAll);

/**
 * @route   GET /api/empleados/:id
 * @desc    Obtener empleado por ID
 * @access  Private (permiso: empleado.ver)
 */
router.get('/:id', requirePermission('empleado.ver'), empleadoIdValidator, empleadoController.findById);

/**
 * @route   PUT /api/empleados/:id
 * @desc    Actualizar empleado
 * @access  Private (permiso: empleado.editar)
 */
router.put('/:id', requirePermission('empleado.editar'), updateEmpleadoValidator, empleadoController.update);

/**
 * @route   DELETE /api/empleados/:id
 * @desc    Eliminar empleado
 * @access  Private (permiso: empleado.eliminar)
 */
router.delete('/:id', requirePermission('empleado.eliminar'), empleadoIdValidator, empleadoController.delete);

/**
 * @route   GET /api/empleados/:id/contratos
 * @desc    Obtener contratos de un empleado
 * @access  Private (permiso: contrato.ver)
 */
router.get('/:id/contratos', requirePermission('contrato.ver'), empleadoIdValidator, empleadoController.getContratos);

/**
 * @route   GET /api/empleados/:id/documentos
 * @desc    Obtener documentos de un empleado
 * @access  Private (permiso: documento.ver)
 */
router.get('/:id/documentos', requirePermission('documento.ver'), empleadoIdValidator, empleadoController.getDocumentos);

export default router;
