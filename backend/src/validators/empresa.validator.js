import { body, param } from 'express-validator';
import validate from '../middlewares/validate.js';

const createEmpresaValidator = [
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 200 })
    .withMessage('El nombre debe tener entre 2 y 200 caracteres'),

  body('ruc')
    .optional()
    .trim()
    .isLength({ min: 11, max: 11 })
    .withMessage('El RUC debe tener 11 dígitos')
    .isNumeric()
    .withMessage('El RUC debe contener solo números'),

  body('direccion')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La dirección no puede exceder 500 caracteres'),

  body('telefono')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('El teléfono no puede exceder 20 caracteres'),

  body('email')
    .optional()
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),

  body('logo')
    .optional()
    .isURL()
    .withMessage('El logo debe ser una URL válida'),

  validate
];

const updateEmpresaValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID inválido'),

  body('nombre')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('El nombre no puede estar vacío')
    .isLength({ min: 2, max: 200 })
    .withMessage('El nombre debe tener entre 2 y 200 caracteres'),

  body('ruc')
    .optional()
    .trim()
    .isLength({ min: 11, max: 11 })
    .withMessage('El RUC debe tener 11 dígitos')
    .isNumeric()
    .withMessage('El RUC debe contener solo números'),

  body('direccion')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La dirección no puede exceder 500 caracteres'),

  body('telefono')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('El teléfono no puede exceder 20 caracteres'),

  body('email')
    .optional()
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),

  body('logo')
    .optional()
    .isURL()
    .withMessage('El logo debe ser una URL válida'),

  body('activo')
    .optional()
    .isBoolean()
    .withMessage('El campo activo debe ser booleano'),

  validate
];

const empresaIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de empresa inválido'),

  validate
];

export {
  createEmpresaValidator,
  updateEmpresaValidator,
  empresaIdValidator
};
