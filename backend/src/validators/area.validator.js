import { body, param } from 'express-validator';
import validate from '../middlewares/validate.js';

export const createAreaValidator = [
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 200 })
    .withMessage('El nombre debe tener entre 2 y 200 caracteres'),

  body('descripcion')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('La descripción no puede exceder 1000 caracteres'),

  body('codigo')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('El código no puede exceder 50 caracteres'),

  body('activo')
    .optional()
    .isBoolean()
    .withMessage('El campo activo debe ser booleano'),

  validate
];

export const updateAreaValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de área inválido'),

  body('nombre')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('El nombre no puede estar vacío')
    .isLength({ min: 2, max: 200 })
    .withMessage('El nombre debe tener entre 2 y 200 caracteres'),

  body('descripcion')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('La descripción no puede exceder 1000 caracteres'),

  body('codigo')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('El código no puede exceder 50 caracteres'),

  body('activo')
    .optional()
    .isBoolean()
    .withMessage('El campo activo debe ser booleano'),

  validate
];

export const areaIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de área inválido'),

  validate
];
