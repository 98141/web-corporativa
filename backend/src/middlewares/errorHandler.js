const { fail } = require("../utils/apiResponse");
const {
  mapMulterError,
  mapDuplicateKeyError,
  mapValidationError,
} = require("../utils/errorMessages");

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Multer (si llega aquí sin manejarse en la ruta)
  if (err.name === "MulterError" || err.code?.startsWith?.("LIMIT_")) {
    const mapped = mapMulterError(err);
    return fail(res, mapped.message, mapped.statusCode);
  }

  if (err.name === "ValidationError") {
    const mapped = mapValidationError(err);
    return fail(res, mapped.message, mapped.statusCode, mapped.data);
  }

  if (err.code === 11000) {
    const mapped = mapDuplicateKeyError(err);
    return fail(res, mapped.message, mapped.statusCode, mapped.data);
  }

  if (err.name === "CastError") {
    return fail(
      res,
      "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
      404
    );
  }

  if (err.type === "entity.too.large") {
    return fail(
      res,
      "El contenido enviado es demasiado grande. Reduce el tamaño del mensaje o los archivos e intenta de nuevo.",
      413
    );
  }

  if (err.name === "JsonWebTokenError") {
    return fail(
      res,
      "La sesión no es válida. Cierra sesión e inicia de nuevo.",
      401
    );
  }

  if (err.name === "TokenExpiredError") {
    return fail(
      res,
      "La sesión ha expirado. Inicia sesión de nuevo para continuar.",
      401
    );
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? "Error interno del servidor. Intenta de nuevo en unos minutos. Si persiste, contacta al administrador."
      : err.message || "Ocurrió un error. Intenta de nuevo.";

  if (statusCode >= 500) {
    console.error(err);
  }

  return fail(res, message, statusCode, err.data || null);
}

module.exports = errorHandler;
