const { body } = require("express-validator");

const loginValidators = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo es obligatorio")
    .isEmail()
    .withMessage("El correo no es válido"),
  body("password").notEmpty().withMessage("La contraseña es obligatoria"),
];

const updateOwnPasswordValidators = [
  body("currentPassword")
    .notEmpty()
    .withMessage("La contraseña actual es obligatoria"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("La nueva contraseña debe tener al menos 8 caracteres")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).+$/)
    .withMessage(
      "La nueva contraseña debe incluir mayúscula, minúscula, número y carácter especial"
    ),
];

module.exports = {
  loginValidators,
  updateOwnPasswordValidators,
};
