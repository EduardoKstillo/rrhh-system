import { body, param } from 'express-validator';
import validate from '../middlewares/validate.js';

const createEmpleadoValidator = [
  body('nombres')
    .trim()
    .notEmpty()
    .withMessage('Los nombres son requeridos')
    .isLength({ min: 2, max: 150 })
    .withMessage('Los nombres deben tener entre 2 y 150 caracteres'),

  body('apellidos')
    .trim()
    .notEmpty()
    .withMessage('Los apellidos son requeridos')
    .isLength({ min: 2, max: 150 })
    .withMessage('Los apellidos deben tener entre 2 y 150 caracteres'),

  body('dni')
    .optional()
    .trim()
    .isLength({ min: 8, max: 8 })
    .withMessage('El DNI debe tener 8 dígitos')
    .isNumeric()
    .withMessage('El DNI debe contener solo números'),

  body('email')
    .optional()
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),

  body('telefono')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('El teléfono no puede exceder 20 caracteres'),

  body('genero')
    .optional()
    .isIn(['MASCULINO', 'FEMENINO', 'OTRO'])
    .withMessage('Género inválido'),

  body('estadoCivil')
    .optional()
    .isIn(['SOLTERO', 'CASADO', 'DIVORCIADO', 'VIUDO', 'CONVIVIENTE'])
    .withMessage('Estado civil inválido'),

  body('fechaNacimiento')
    .optional()
    .isISO8601()
    .withMessage('Fecha de nacimiento inválida'),

  body('direccion')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La dirección no puede exceder 500 caracteres'),

  body('nombreContactoEmergencia')
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage('El nombre del contacto no puede exceder 150 caracteres'),

  body('telefonoContactoEmergencia')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('El teléfono del contacto no puede exceder 20 caracteres'),

  body('fechaIngreso')
    .notEmpty()
    .withMessage('La fecha de ingreso es requerida')
    .isISO8601()
    .withMessage('Fecha de ingreso inválida'),

  body('fechaSalida')
    .optional()
    .isISO8601()
    .withMessage('Fecha de salida inválida'),

  body('areaId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('ID de área inválido'),

  body('puestoId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('ID de puesto inválido'),

  body('usuarioId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('ID de usuario inválido'),

  validate
];

const updateEmpleadoValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de empleado inválido'),

  body('nombres')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Los nombres no pueden estar vacíos')
    .isLength({ min: 2, max: 150 })
    .withMessage('Los nombres deben tener entre 2 y 150 caracteres'),

  body('apellidos')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Los apellidos no pueden estar vacíos')
    .isLength({ min: 2, max: 150 })
    .withMessage('Los apellidos deben tener entre 2 y 150 caracteres'),

  body('dni')
    .optional()
    .trim()
    .isLength({ min: 8, max: 8 })
    .withMessage('El DNI debe tener 8 dígitos')
    .isNumeric()
    .withMessage('El DNI debe contener solo números'),

  body('email')
    .optional()
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),

  body('telefono')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('El teléfono no puede exceder 20 caracteres'),

  body('genero')
    .optional()
    .isIn(['MASCULINO', 'FEMENINO', 'OTRO'])
    .withMessage('Género inválido'),

  body('estadoCivil')
    .optional()
    .isIn(['SOLTERO', 'CASADO', 'DIVORCIADO', 'VIUDO', 'CONVIVIENTE'])
    .withMessage('Estado civil inválido'),

  body('fechaNacimiento')
    .optional()
    .isISO8601()
    .withMessage('Fecha de nacimiento inválida'),

  body('direccion')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La dirección no puede exceder 500 caracteres'),

  body('nombreContactoEmergencia')
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage('El nombre del contacto no puede exceder 150 caracteres'),

  body('telefonoContactoEmergencia')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('El teléfono del contacto no puede exceder 20 caracteres'),

  body('fechaIngreso')
    .optional()
    .isISO8601()
    .withMessage('Fecha de ingreso inválida'),

  body('fechaSalida')
    .optional()
    .isISO8601()
    .withMessage('Fecha de salida inválida'),

  body('estado')
    .optional()
    .isBoolean()
    .withMessage('El estado debe ser booleano'),

  body('estadoDetallado')
    .optional()
    .isIn(['ACTIVO', 'CESADO', 'SUSPENDIDO', 'LICENCIA', 'VACACIONES'])
    .withMessage('Estado detallado inválido'),

  body('areaId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('ID de área inválido'),

  body('puestoId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('ID de puesto inválido'),

  validate
];

const empleadoIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de empleado inválido'),

  validate
];

export {
  createEmpleadoValidator,
  updateEmpleadoValidator,
  empleadoIdValidator
};
