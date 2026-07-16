const { body, param } = require("express-validator");
const User = require("../models/User");

const passwordRules = body("password")
  .isLength({ min: 8 })
  .withMessage("La contraseña debe tener al menos 8 caracteres")
  .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).+$/)
  .withMessage(
    "La contraseña debe incluir mayúscula, minúscula, número y carácter especial"
  );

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
        throw new Error(
          "Ya existe un registro con este correo electrónico. Usa otro valor e intenta de nuevo."
        );
      }

      return true;
    }),
  passwordRules,
  body("role")
    .isIn(User.ROLES)
    .withMessage("El rol debe ser superadmin, admin o asesor"),
];

const updateUserValidators = [
  param("id")
    .isMongoId()
    .withMessage(
      "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento."
    ),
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
        throw new Error(
          "Ya existe un registro con este correo electrónico. Usa otro valor e intenta de nuevo."
        );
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
  param("id")
    .isMongoId()
    .withMessage(
      "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento."
    ),
  passwordRules,
];

const toggleActiveValidators = [
  param("id")
    .isMongoId()
    .withMessage(
      "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento."
    ),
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
