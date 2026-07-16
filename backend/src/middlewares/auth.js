const User = require("../models/User");
const { verifyToken } = require("../utils/jwt");
const { fail } = require("../utils/apiResponse");

const SESSION_ERROR = "Sesión inválida o expirada";
const FORBIDDEN_ERROR = "No tienes permisos para esta acción";

async function auth(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return fail(res, SESSION_ERROR, 401);
    }

    const token = header.slice(7).trim();

    if (!token) {
      return fail(res, SESSION_ERROR, 401);
    }

    let payload;

    try {
      payload = verifyToken(token);
    } catch {
      return fail(res, SESSION_ERROR, 401);
    }

    const user = await User.findById(payload.id);

    if (!user || !user.active) {
      return fail(res, SESSION_ERROR, 401);
    }

    if (user.passwordChangedAt) {
      if (
        !payload.iat ||
        payload.iat * 1000 < user.passwordChangedAt.getTime()
      ) {
        return fail(res, SESSION_ERROR, 401);
      }
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return fail(res, SESSION_ERROR, 401);
    }

    if (!roles.includes(req.user.role)) {
      return fail(res, FORBIDDEN_ERROR, 403);
    }

    return next();
  };
}

module.exports = {
  auth,
  authorize,
};
