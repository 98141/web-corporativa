const { body, param } = require("express-validator");
const AboutSection = require("../models/AboutSection");

const idValidator = param("id")
  .isMongoId()
  .withMessage("La sección solicitada no existe. Verifica el identificador.");

const sectionFields = [
  body("subtitle")
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 200 })
    .withMessage("El subtítulo no puede superar 200 caracteres"),
  body("content").optional({ nullable: true }).isString(),
  body("image").optional({ nullable: true }).isString(),
  body("style")
    .optional()
    .isIn(AboutSection.STYLES)
    .withMessage("El estilo debe ser imagen, tarjeta o texto"),
  body("order").optional().isInt().withMessage("El orden debe ser un entero"),
  body("active")
    .optional()
    .isBoolean()
    .withMessage("El estado debe ser verdadero o falso"),
];

const createSectionValidators = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("El título es obligatorio")
    .isLength({ max: 160 })
    .withMessage("El título no puede superar 160 caracteres"),
  ...sectionFields,
];

const updateSectionValidators = [
  idValidator,
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El título no puede estar vacío")
    .isLength({ max: 160 })
    .withMessage("El título no puede superar 160 caracteres"),
  ...sectionFields,
];

const orderValidators = [
  idValidator,
  body("direction")
    .isIn(["up", "down"])
    .withMessage("La dirección debe ser up o down"),
];

const activeValidators = [
  idValidator,
  body("active")
    .isBoolean()
    .withMessage("El estado debe ser verdadero o falso"),
];

module.exports = {
  createSectionValidators,
  updateSectionValidators,
  orderValidators,
  activeValidators,
  idValidator,
};
