import { body, param } from 'express-validator';
import validate from '../middlewares/validate.js';

const createUsuarioValidator = [
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  
  body('apellido')
    .trim()
    .notEmpty()
    .withMessage('El apellido es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El apellido debe tener entre 2 y 100 caracteres'),
  
  body('email')
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres')
    .matches(/[A-Z]/)
    .withMessage('La contraseña debe contener al menos una mayúscula')
    .matches(/[a-z]/)
    .withMessage('La contraseña debe contener al menos una minúscula')
    .matches(/[0-9]/)
    .withMessage('La contraseña debe contener al menos un número'),
  
  body('empresasIds')
    .optional()
    .isArray()
    .withMessage('empresasIds debe ser un array'),
  
  body('empresasIds.*')
    .optional()
    .isInt({ min: 1 })
    .withMessage('ID de empresa inválido'),

  body('esSuperAdmin')
    .optional()
    .isBoolean()
    .withMessage('esSuperAdmin debe ser booleano'),
  
  body('estado')
    .optional()
    .isBoolean()
    .withMessage('El estado debe ser booleano'),
  
  validate
];

const updateUsuarioValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de usuario inválido'),
  
  body('nombre')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('El nombre no puede estar vacío')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  
  body('apellido')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('El apellido no puede estar vacío')
    .isLength({ min: 2, max: 100 })
    .withMessage('El apellido debe tener entre 2 y 100 caracteres'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  
  body('estado')
    .optional()
    .isBoolean()
    .withMessage('El estado debe ser booleano'),
  
  validate
];

const assignRolesValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de usuario inválido'),
  
  body('empresaId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('ID de empresa inválido'),
  
  body('roles')
    .isArray({ min: 1 })
    .withMessage('Debe proporcionar al menos un rol'),
  
  body('roles.*')
    .isInt({ min: 1 })
    .withMessage('ID de rol inválido'),
  
  validate
];

const usuarioIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de usuario inválido'),
  
  validate
];

export {
  createUsuarioValidator,
  updateUsuarioValidator,
  assignRolesValidator,
  usuarioIdValidator
};