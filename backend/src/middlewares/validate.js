const { validationResult } = require("express-validator");
const { fail } = require("../utils/apiResponse");

function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const fields = {};
    const messages = [];

    errors.array({ onlyFirstError: true }).forEach((item) => {
      const key = item.path || item.param || "general";
      if (!fields[key]) {
        fields[key] = item.msg;
        messages.push(item.msg);
      }
    });

    return fail(
      res,
      messages.join(". ") || "Hay datos inválidos. Corrige los campos marcados.",
      400,
      { fields }
    );
  }

  return next();
}

module.exports = validate;
