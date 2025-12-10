import { body, param } from 'express-validator';
import validate from '../middlewares/validate.js';

const createPuestoValidator = [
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

  body('areaId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('ID de área inválido'),

  body('activo')
    .optional()
    .isBoolean()
    .withMessage('El campo activo debe ser booleano'),

  validate
];

const updatePuestoValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de puesto inválido'),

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

  body('areaId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('ID de área inválido'),

  body('activo')
    .optional()
    .isBoolean()
    .withMessage('El campo activo debe ser booleano'),

  validate
];

const puestoIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de puesto inválido'),

  validate
];

export {
  createPuestoValidator,
  updatePuestoValidator,
  puestoIdValidator
};
