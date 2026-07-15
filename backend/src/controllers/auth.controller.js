const User = require("../models/User");
const { signToken } = require("../utils/jwt");
const { success, fail } = require("../utils/apiResponse");

const CREDENTIALS_ERROR = "Credenciales incorrectas";

async function login(req, res, next) {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");

    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user || !user.active || !(await user.comparePassword(password))) {
      return fail(res, CREDENTIALS_ERROR, 401);
    }

    user.lastLogin = new Date();
    await user.save();

    const token = signToken(user);

    return success(
      res,
      {
        token,
        user: user.toJSON(),
      },
      "Inicio de sesión exitoso"
    );
  } catch (error) {
    return next(error);
  }
}

async function me(req, res, next) {
  try {
    return success(res, req.user, "Usuario autenticado");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
  me,
};
