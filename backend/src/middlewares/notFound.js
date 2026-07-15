const { fail } = require("../utils/apiResponse");

function notFound(req, res) {
  return fail(res, `Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404);
}

module.exports = notFound;
