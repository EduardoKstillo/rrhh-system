import express from 'express';
const router = express.Router();
import documentoController from '../controllers/documento.controller.js';
import { authenticate, requirePermission } from '../middlewares/auth.middleware.js';
import { body, param } from 'express-validator';
import validate from '../middlewares/validate.js';

/**
 * Todas las rutas requieren autenticación
 */
router.use(authenticate);

// Validadores simples para documento
const createDocumentoValidator = [
  body('empleadoId').isInt({ min: 1 }).withMessage('ID de empleado inválido'),
  body('tipo').isIn(['CONTRATO', 'CERTIFICADO', 'CARTA', 'MEMORANDUM', 'DNI', 'CURRICULUM', 'OTROS']).withMessage('Tipo de documento inválido'),
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido'),
  body('url').isURL().withMessage('URL inválida'),
  validate
];

const documentoIdValidator = [
  param('id').isInt({ min: 1 }).withMessage('ID de documento inválido'),
  validate
];

/**
 * @route   POST /api/documentos
 * @desc    Crear documento
 * @access  Private (permiso: documento.subir)
 */
router.post('/', requirePermission('documento.subir'), createDocumentoValidator, documentoController.create);

/**
 * @route   GET /api/documentos
 * @desc    Listar documentos
 * @access  Private (permiso: documento.ver)
 */
router.get('/', requirePermission('documento.ver'), documentoController.findAll);

/**
 * @route   GET /api/documentos/:id
 * @desc    Obtener documento por ID
 * @access  Private (permiso: documento.ver)
 */
router.get('/:id', requirePermission('documento.ver'), documentoIdValidator, documentoController.findById);

/**
 * @route   PUT /api/documentos/:id
 * @desc    Actualizar documento
 * @access  Private (permiso: documento.subir)
 */
router.put('/:id', requirePermission('documento.subir'), documentoIdValidator, documentoController.update);

/**
 * @route   DELETE /api/documentos/:id
 * @desc    Eliminar documento
 * @access  Private (permiso: documento.eliminar)
 */
router.delete('/:id', requirePermission('documento.eliminar'), documentoIdValidator, documentoController.delete);

export default router;