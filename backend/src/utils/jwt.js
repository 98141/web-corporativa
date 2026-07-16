const jwt = require("jsonwebtoken");

function getSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET no está definida en las variables de entorno.");
  }

  return secret;
}

function signToken(user, options = {}) {
  const expiresIn = process.env.JWT_EXPIRES_IN || "8h";
  const payload = {
    id: user._id.toString(),
    role: user.role,
  };
  if (options.issuedAt) {
    payload.iat = options.issuedAt;
  }

  return jwt.sign(
    payload,
    getSecret(),
    { expiresIn }
  );
}

function verifyToken(token) {
  try {
    return jwt.verify(token, getSecret());
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      const expiredError = new Error("La sesión ha expirado");
      expiredError.name = "TokenExpiredError";
      expiredError.statusCode = 401;
      throw expiredError;
    }

    const invalidError = new Error("Token inválido");
    invalidError.name = "JsonWebTokenError";
    invalidError.statusCode = 401;
    throw invalidError;
  }
}

module.exports = {
  signToken,
  verifyToken,
};
