import express from 'express';
const router = express.Router();

import contratoController from '../controllers/contrato.controller.js';
import { authenticate, requirePermission } from '../middlewares/auth.middleware.js';
import { 
  createContratoValidator, 
  updateContratoValidator, 
  contratoIdValidator 
} from '../validators/contrato.validator.js';

/**
 * Todas las rutas requieren autenticación
 */
router.use(authenticate);

/**
 * @route   POST /api/contratos
 * @desc    Crear contrato
 * @access  Private (permiso: contrato.crear)
 */
router.post('/', requirePermission('contrato.crear'), createContratoValidator, contratoController.create);

/**
 * @route   GET /api/contratos
 * @desc    Listar contratos
 * @access  Private (permiso: contrato.ver)
 */
router.get('/', requirePermission('contrato.ver'), contratoController.findAll);

/**
 * @route   GET /api/contratos/:id
 * @desc    Obtener contrato por ID
 * @access  Private (permiso: contrato.ver)
 */
router.get('/:id', requirePermission('contrato.ver'), contratoIdValidator, contratoController.findById);

/**
 * @route   PUT /api/contratos/:id
 * @desc    Actualizar contrato
 * @access  Private (permiso: contrato.editar)
 */
router.put('/:id', requirePermission('contrato.editar'), updateContratoValidator, contratoController.update);

/**
 * @route   DELETE /api/contratos/:id
 * @desc    Eliminar contrato
 * @access  Private (permiso: contrato.eliminar)
 */
router.delete('/:id', requirePermission('contrato.eliminar'), contratoIdValidator, contratoController.delete);

export default router;
