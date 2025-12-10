import { body, param } from 'express-validator';
import validate from '../middlewares/validate.js';

const createContratoValidator = [
  body('empleadoId')
    .notEmpty()
    .withMessage('El ID del empleado es requerido')
    .isInt({ min: 1 })
    .withMessage('ID de empleado inválido'),

  body('tipo')
    .notEmpty()
    .withMessage('El tipo de contrato es requerido')
    .isIn(['PLANILLA', 'HONORARIOS', 'LOCACION_SERVICIOS', 'CAS', 'PRACTICAS', 'TERCERIZADO'])
    .withMessage('Tipo de contrato inválido'),

  body('fechaInicio')
    .notEmpty()
    .withMessage('La fecha de inicio es requerida')
    .isISO8601()
    .withMessage('Fecha de inicio inválida'),

  body('fechaFin')
    .optional()
    .isISO8601()
    .withMessage('Fecha de fin inválida'),

  body('sueldo')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El sueldo debe ser un número positivo'),

  body('moneda')
    .optional()
    .isIn(['PEN', 'USD', 'EUR'])
    .withMessage('Moneda inválida'),

  body('archivoUrl')
    .optional()
    .isURL()
    .withMessage('La URL del archivo debe ser válida'),

  body('observaciones')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Las observaciones no pueden exceder 1000 caracteres'),

  validate
];

const updateContratoValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de contrato inválido'),

  body('tipo')
    .optional()
    .isIn(['PLANILLA', 'HONORARIOS', 'LOCACION_SERVICIOS', 'CAS', 'PRACTICAS', 'TERCERIZADO'])
    .withMessage('Tipo de contrato inválido'),

  body('fechaInicio')
    .optional()
    .isISO8601()
    .withMessage('Fecha de inicio inválida'),

  body('fechaFin')
    .optional()
    .isISO8601()
    .withMessage('Fecha de fin inválida'),

  body('sueldo')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El sueldo debe ser un número positivo'),

  body('moneda')
    .optional()
    .isIn(['PEN', 'USD', 'EUR'])
    .withMessage('Moneda inválida'),

  body('archivoUrl')
    .optional()
    .isURL()
    .withMessage('La URL del archivo debe ser válida'),

  body('observaciones')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Las observaciones no pueden exceder 1000 caracteres'),

  body('activo')
    .optional()
    .isBoolean()
    .withMessage('El campo activo debe ser booleano'),

  validate
];

const contratoIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de contrato inválido'),

  validate
];

export {
  createContratoValidator,
  updateContratoValidator,
  contratoIdValidator
};
