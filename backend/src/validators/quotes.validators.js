const { body } = require("express-validator");
const QuoteRequest = require("../models/QuoteRequest");
const { parseBoolean } = require("../utils/sanitize");
const { PRESENTATION_VALUES } = require("../config/presentations");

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
  body("project.items")
    .isArray({ min: 1, max: 10 })
    .withMessage("Selecciona entre 1 y 10 categorías")
    .custom((items) => {
      const totalProducts = items.reduce(
        (total, item) =>
          total + (Array.isArray(item?.products) ? item.products.length : 0),
        0
      );
      if (totalProducts > 30) {
        throw new Error(
          "Puedes seleccionar máximo 30 productos en total. Quita algunos e intenta de nuevo."
        );
      }
      return true;
    }),
  body("project.items.*.category")
    .notEmpty()
    .withMessage("Cada ítem debe incluir una categoría")
    .isMongoId()
    .withMessage("Una de las categorías seleccionadas no es válida"),
  body("project.items.*.products")
    .optional({ nullable: true })
    .isArray({ max: 30 })
    .withMessage("Los productos de cada categoría deben enviarse como una lista"),
  body("project.items.*.products.*")
    .isMongoId()
    .withMessage("Uno de los productos seleccionados no es válido"),
  body("project.formulaSource")
    .isIn(QuoteRequest.FORMULA_SOURCES)
    .withMessage("El origen de la fórmula debe ser propia o estandar_naisad"),
  body("project.estimatedQty").optional({ nullable: true, checkFalsy: true }).trim(),
  body("project.presentations")
    .optional({ nullable: true })
    .isArray({ max: PRESENTATION_VALUES.length })
    .withMessage("Las presentaciones deben enviarse como una lista")
    .custom((values) => {
      if (new Set(values).size !== values.length) {
        throw new Error("No repitas presentaciones");
      }
      return true;
    }),
  body("project.presentations.*")
    .isIn(PRESENTATION_VALUES)
    .withMessage("Una de las presentaciones seleccionadas no es válida"),
  body("project.presentationOther")
    .custom((value, { req }) => {
      if (
        req.body.project?.presentations?.includes("otra") &&
        !String(value || "").trim()
      ) {
        throw new Error("Indica cuál es la otra presentación deseada");
      }
      if (String(value || "").trim().length > 100) {
        throw new Error("La otra presentación no puede superar 100 caracteres");
      }
      return true;
    }),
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
