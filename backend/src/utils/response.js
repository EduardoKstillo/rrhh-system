/**
 * Funciones helper para respuestas HTTP estandarizadas
 */

const success = (res, data, message = 'Operación exitosa', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

const error = (res, message = 'Error en la operación', statusCode = 500, errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors })
  });
};

const created = (res, data, message = 'Recurso creado exitosamente') => {
  return success(res, data, message, 201);
};

const noContent = (res, message = 'Operación exitosa sin contenido') => {
  return res.status(204).send();
};

const badRequest = (res, message = 'Solicitud incorrecta', errors = null) => {
  return error(res, message, 400, errors);
};

const unauthorized = (res, message = 'No autorizado') => {
  return error(res, message, 401);
};

const forbidden = (res, message = 'Acceso prohibido') => {
  return error(res, message, 403);
};

const notFound = (res, message = 'Recurso no encontrado') => {
  return error(res, message, 404);
};

const conflict = (res, message = 'Conflicto con el estado actual', errors = null) => {
  return error(res, message, 409, errors);
};

const serverError = (res, message = 'Error interno del servidor') => {
  return error(res, message, 500);
};

const response = {
  success,
  error,
  created,
  noContent,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  serverError
};

export default response;
