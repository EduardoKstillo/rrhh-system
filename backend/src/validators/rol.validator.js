import { body, param } from 'express-validator';
import validate from '../middlewares/validate.js';

const createRolValidator = [
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),

  body('descripcion')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres'),

  body('permisos')
    .optional()
    .isArray()
    .withMessage('Los permisos deben ser un array'),

  body('permisos.*')
    .isInt({ min: 1 })
    .withMessage('ID de permiso inválido'),

  validate
];

const updateRolValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de rol inválido'),

  body('nombre')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('El nombre no puede estar vacío')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),

  body('descripcion')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres'),

  body('activo')
    .optional()
    .isBoolean()
    .withMessage('El campo activo debe ser booleano'),

  validate
];

const assignPermisosValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de rol inválido'),

  body('permisos')
    .isArray({ min: 1 })
    .withMessage('Debe proporcionar al menos un permiso'),

  body('permisos.*')
    .isInt({ min: 1 })
    .withMessage('ID de permiso inválido'),

  validate
];

const rolIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de rol inválido'),

  validate
];

export {
  createRolValidator,
  updateRolValidator,
  assignPermisosValidator,
  rolIdValidator
};
