const { validationResult } = require("express-validator");
const { fail } = require("../utils/apiResponse");

function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const message = errors
      .array()
      .map((item) => item.msg)
      .join(". ");
    return fail(res, message, 400);
  }

  return next();
}

module.exports = validate;
