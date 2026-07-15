const { fail } = require("../utils/apiResponse");

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((item) => item.message)
      .join(". ");
    return fail(res, message || "Datos inválidos", 400);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "campo";
    return fail(res, `Ya existe un registro con ese ${field}`, 400);
  }

  if (err.name === "CastError") {
    return fail(res, "Identificador inválido", 400);
  }

  if (err.name === "JsonWebTokenError") {
    return fail(res, "Token inválido", 401);
  }

  if (err.name === "TokenExpiredError") {
    return fail(res, "La sesión ha expirado", 401);
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? "Error interno del servidor"
      : err.message || "Ocurrió un error";

  if (statusCode === 500) {
    console.error(err);
  }

  return fail(res, message, statusCode);
}

module.exports = errorHandler;
