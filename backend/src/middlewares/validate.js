const { validationResult } = require("express-validator");
const { fail } = require("../utils/apiResponse");

function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const fields = {};
    const messages = [];
    const list = errors.array({ onlyFirstError: true });

    list.forEach((item) => {
      const key = item.path || item.param || "general";
      if (!fields[key]) {
        fields[key] = item.msg;
        messages.push(item.msg);
      }
    });

    // :id inválido → 404 limpio (evita CastError 500; no es error de formulario)
    const onlyInvalidId =
      list.length > 0 &&
      list.every((item) => (item.path || item.param) === "id");

    return fail(
      res,
      messages.join(". ") || "Hay datos inválidos. Corrige los campos marcados.",
      onlyInvalidId ? 404 : 400,
      onlyInvalidId ? null : { fields }
    );
  }

  return next();
}

module.exports = validate;
