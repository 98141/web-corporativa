const { body, param } = require("express-validator");
const User = require("../models/User");

const passwordRules = body("password")
  .isLength({ min: 8 })
  .withMessage("La contraseña debe tener al menos 8 caracteres")
  .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
  .withMessage("La contraseña debe incluir letras y números");

const createUserValidators = [
  body("name").trim().notEmpty().withMessage("El nombre es obligatorio"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo es obligatorio")
    .isEmail()
    .withMessage("El correo no es válido")
    .custom(async (email) => {
      const existing = await User.findOne({
        email: String(email).trim().toLowerCase(),
      });

      if (existing) {
        throw new Error("Ya existe un usuario con ese correo");
      }

      return true;
    }),
  passwordRules,
  body("role")
    .isIn(User.ROLES)
    .withMessage("El rol debe ser superadmin, admin o asesor"),
];

const updateUserValidators = [
  param("id").isMongoId().withMessage("Identificador de usuario inválido"),
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El nombre no puede estar vacío"),
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("El correo no es válido")
    .custom(async (email, { req }) => {
      const existing = await User.findOne({
        email: String(email).trim().toLowerCase(),
        _id: { $ne: req.params.id },
      });

      if (existing) {
        throw new Error("Ya existe un usuario con ese correo");
      }

      return true;
    }),
  body("role")
    .optional()
    .isIn(User.ROLES)
    .withMessage("El rol debe ser superadmin, admin o asesor"),
  body("password")
    .not()
    .exists()
    .withMessage("La contraseña no se actualiza por esta ruta"),
];

const updatePasswordValidators = [
  param("id").isMongoId().withMessage("Identificador de usuario inválido"),
  passwordRules,
];

const toggleActiveValidators = [
  param("id").isMongoId().withMessage("Identificador de usuario inválido"),
  body("active")
    .isBoolean()
    .withMessage("El campo active debe ser verdadero o falso"),
];

module.exports = {
  createUserValidators,
  updateUserValidators,
  updatePasswordValidators,
  toggleActiveValidators,
};
