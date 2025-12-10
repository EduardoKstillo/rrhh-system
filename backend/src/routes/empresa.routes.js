import express from 'express';
import empresaController from '../controllers/empresa.controller.js';
import { authenticate, requireSuperAdmin } from '../middlewares/auth.middleware.js';
import { 
  createEmpresaValidator, 
  updateEmpresaValidator, 
  empresaIdValidator 
} from '../validators/empresa.validator.js';

const router = express.Router();

/**
 * Todas las rutas de empresa requieren SuperAdmin
 */
router.use(authenticate, requireSuperAdmin);

/**
 * @route   POST /api/empresas
 * @desc    Crear empresa
 * @access  SuperAdmin
 */
router.post('/', createEmpresaValidator, empresaController.create);

/**
 * @route   GET /api/empresas
 * @desc    Listar empresas
 * @access  SuperAdmin
 */
router.get('/', empresaController.findAll);

/**
 * @route   GET /api/empresas/:id
 * @desc    Obtener empresa por ID
 * @access  SuperAdmin
 */
router.get('/:id', empresaIdValidator, empresaController.findById);

/**
 * @route   PUT /api/empresas/:id
 * @desc    Actualizar empresa
 * @access  SuperAdmin
 */
router.put('/:id', updateEmpresaValidator, empresaController.update);

/**
 * @route   DELETE /api/empresas/:id
 * @desc    Eliminar empresa
 * @access  SuperAdmin
 */
router.delete('/:id', empresaIdValidator, empresaController.delete);

/**
 * @route   GET /api/empresas/:id/stats
 * @desc    Obtener estadísticas de la empresa
 * @access  SuperAdmin
 */
router.get('/:id/stats', empresaIdValidator, empresaController.getStats);

/**
 * @route   GET /api/empresas/:id/usuarios
 * @desc    Obtener usuarios de una empresa
 * @access  SuperAdmin
 */
router.get('/:id/usuarios', empresaIdValidator, async (req, res, next) => {
  try {
    const empresaService = (await import('../services/empresa.service.js')).default;
    const response = (await import('../utils/response.js')).default;
    
    const { id } = req.params;
    const usuarios = await empresaService.getUsuarios(parseInt(id));
    
    return response.success(res, usuarios);
  } catch (error) {
    next(error);
  }
});

export default router;