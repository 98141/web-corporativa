const { body, param, query } = require("express-validator");

function cleanStringArray(value) {
  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value)) {
    throw new Error("Debe ser un arreglo de textos");
  }

  return value
    .map((item) => String(item ?? "").trim())
    .filter(Boolean);
}

const mongoIdParam = param("id")
  .isMongoId()
  .withMessage(
    "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento."
  );

const orderDirectionValidators = [
  mongoIdParam,
  body("direction")
    .isIn(["up", "down"])
    .withMessage("direction debe ser up o down"),
];

const publishValidators = [
  mongoIdParam,
  body("published")
    .isBoolean()
    .withMessage("El campo published debe ser verdadero o falso"),
];

const featureValidators = [
  mongoIdParam,
  body("featured")
    .isBoolean()
    .withMessage("El campo featured debe ser verdadero o falso"),
];

const activeValidators = [
  mongoIdParam,
  body("active")
    .isBoolean()
    .withMessage("El campo active debe ser verdadero o falso"),
];

const seoOptional = [
  body("seo").optional({ nullable: true }).isObject().withMessage("seo inválido"),
  body("seo.title").optional({ nullable: true }).isString().trim(),
  body("seo.description").optional({ nullable: true }).isString().trim(),
];

const createCategoryValidators = [
  body("name").trim().notEmpty().withMessage("El nombre es obligatorio"),
  body("slug").optional({ nullable: true }).isString().trim(),
  body("description").optional({ nullable: true }).isString().trim(),
  body("image").optional({ nullable: true }).isString().trim(),
  body("order").optional().isInt().withMessage("order debe ser un número entero"),
  body("active").optional().isBoolean(),
  ...seoOptional,
];

const updateCategoryValidators = [
  mongoIdParam,
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El nombre no puede estar vacío"),
  body("slug").optional({ nullable: true }).isString().trim(),
  body("description").optional({ nullable: true }).isString().trim(),
  body("image").optional({ nullable: true }).isString().trim(),
  body("order").optional().isInt().withMessage("order debe ser un número entero"),
  body("active").optional().isBoolean(),
  ...seoOptional,
];

const createProductValidators = [
  body("name").trim().notEmpty().withMessage("El nombre es obligatorio"),
  body("slug").optional({ nullable: true }).isString().trim(),
  body("category")
    .notEmpty()
    .withMessage("La categoría es obligatoria")
    .isMongoId()
    .withMessage("La categoría no es válida"),
  body("shortDesc")
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 200 })
    .withMessage("La descripción corta no puede superar 200 caracteres"),
  body("fullDesc").optional({ nullable: true }).isString(),
  body("images").optional().customSanitizer(cleanStringArray),
  body("benefits").optional().customSanitizer(cleanStringArray),
  body("applications").optional().customSanitizer(cleanStringArray),
  body("presentations").optional().customSanitizer(cleanStringArray),
  body("customizationOptions").optional().customSanitizer(cleanStringArray),
  body("tags").optional().customSanitizer(cleanStringArray),
  body("featured").optional().isBoolean(),
  body("published").optional().isBoolean(),
  body("order").optional().isInt(),
  ...seoOptional,
];

const updateProductValidators = [
  mongoIdParam,
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El nombre no puede estar vacío"),
  body("slug").optional({ nullable: true }).isString().trim(),
  body("category")
    .optional()
    .isMongoId()
    .withMessage("La categoría no es válida"),
  body("shortDesc")
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 200 })
    .withMessage("La descripción corta no puede superar 200 caracteres"),
  body("fullDesc").optional({ nullable: true }).isString(),
  body("images").optional().customSanitizer(cleanStringArray),
  body("benefits").optional().customSanitizer(cleanStringArray),
  body("applications").optional().customSanitizer(cleanStringArray),
  body("presentations").optional().customSanitizer(cleanStringArray),
  body("customizationOptions").optional().customSanitizer(cleanStringArray),
  body("tags").optional().customSanitizer(cleanStringArray),
  body("featured").optional().isBoolean(),
  body("published").optional().isBoolean(),
  body("order").optional().isInt(),
  ...seoOptional,
];

const createServiceValidators = [
  body("name").trim().notEmpty().withMessage("El nombre es obligatorio"),
  body("slug").optional({ nullable: true }).isString().trim(),
  body("description").optional({ nullable: true }).isString().trim(),
  body("benefits").optional().customSanitizer(cleanStringArray),
  body("images").optional().customSanitizer(cleanStringArray),
  body("order").optional().isInt(),
  body("published").optional().isBoolean(),
  ...seoOptional,
];

const updateServiceValidators = [
  mongoIdParam,
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El nombre no puede estar vacío"),
  body("slug").optional({ nullable: true }).isString().trim(),
  body("description").optional({ nullable: true }).isString().trim(),
  body("benefits").optional().customSanitizer(cleanStringArray),
  body("images").optional().customSanitizer(cleanStringArray),
  body("order").optional().isInt(),
  body("published").optional().isBoolean(),
  ...seoOptional,
];

const listProductsQuery = [
  query("category").optional().isString().trim(),
  query("featured").optional().isIn(["true", "false", "1", "0"]),
  query("tag").optional().isString().trim(),
  query("search").optional().isString().trim(),
  query("published").optional().isIn(["true", "false", "1", "0"]),
];

const idParamValidators = [mongoIdParam];

module.exports = {
  cleanStringArray,
  mongoIdParam,
  idParamValidators,
  orderDirectionValidators,
  publishValidators,
  featureValidators,
  activeValidators,
  createCategoryValidators,
  updateCategoryValidators,
  createProductValidators,
  updateProductValidators,
  createServiceValidators,
  updateServiceValidators,
  listProductsQuery,
};
