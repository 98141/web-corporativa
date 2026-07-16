const { body } = require("express-validator");
const QuoteRequest = require("../models/QuoteRequest");
const { parseBoolean } = require("../utils/sanitize");

const createQuoteValidators = [
  body("contact.name").trim().notEmpty().withMessage("El nombre es obligatorio"),
  body("contact.company").trim().notEmpty().withMessage("La empresa es obligatoria"),
  body("contact.email")
    .trim()
    .notEmpty()
    .withMessage("El correo es obligatorio")
    .isEmail()
    .withMessage("El correo no es válido"),
  body("contact.phone").trim().notEmpty().withMessage("El teléfono es obligatorio"),
  body("contact.city").optional({ nullable: true, checkFalsy: true }).trim(),
  body("contact.country").optional({ nullable: true, checkFalsy: true }).trim(),
  body("project.category")
    .trim()
    .notEmpty()
    .withMessage("La categoría es obligatoria")
    .isMongoId()
    .withMessage("La categoría no es válida"),
  body("project.product")
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage("El producto no es válido"),
  body("project.formulaSource")
    .isIn(QuoteRequest.FORMULA_SOURCES)
    .withMessage("El origen de la fórmula debe ser propia o estandar_naisad"),
  body("project.estimatedQty").optional({ nullable: true, checkFalsy: true }).trim(),
  body("project.presentation").optional({ nullable: true, checkFalsy: true }).trim(),
  body("project.packagingType").optional({ nullable: true, checkFalsy: true }).trim(),
  body("project.hasBrandDesign")
    .optional({ nullable: true, checkFalsy: true })
    .custom((value) => {
      const parsed = parseBoolean(value);
      if (typeof parsed !== "boolean") {
        throw new Error("El campo de diseño de marca debe ser verdadero o falso");
      }
      return true;
    }),
  body("project.launchDate")
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage("La fecha de lanzamiento no es válida"),
  body("project.description")
    .trim()
    .notEmpty()
    .withMessage("La descripción es obligatoria")
    .isLength({ max: 2000 })
    .withMessage("La descripción no puede superar 2000 caracteres"),
  body("consent.dataProcessing")
    .custom((value) => parseBoolean(value) === true)
    .withMessage("Debes aceptar la política de tratamiento de datos"),
  body("consent.privacyPolicy")
    .custom((value) => parseBoolean(value) === true)
    .withMessage("Debes aceptar la política de tratamiento de datos"),
];

module.exports = {
  createQuoteValidators,
};
