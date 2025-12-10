// middlewares/errorHandler.js
import { AppError } from '../utils/errors.js';
import response from '../utils/response.js';

/**
 * Middleware para manejo centralizado de errores
 */
const errorHandler = (err, req, res, next) => {
  // Log del error
  console.error('Error capturado:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  });

  // Si es un error operacional conocido
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && { errors: err.errors })
    });
  }

  // Errores de Prisma
  if (err.code) {
    return handlePrismaError(err, res);
  }

  // Error genérico
  return response.serverError(res, 'Error interno del servidor');
};

/**
 * Manejo específico de errores de Prisma
 */
const handlePrismaError = (err, res) => {
  switch (err.code) {
    case 'P2002':
      // Unique constraint violation
      const field = err.meta?.target?.[0] || 'campo';
      return response.conflict(res, `El ${field} ya existe`);
    
    case 'P2025':
      // Record not found
      return response.notFound(res, 'Registro no encontrado');
    
    case 'P2003':
      // Foreign key constraint
      return response.badRequest(res, 'Referencia inválida');
    
    case 'P2014':
      // Invalid ID
      return response.badRequest(res, 'ID inválido');
    
    default:
      console.error('Error de Prisma no manejado:', err.code);
      return response.serverError(res, 'Error en la base de datos');
  }
};

export default errorHandler;
