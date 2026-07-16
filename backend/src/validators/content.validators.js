const { body, param, query } = require("express-validator");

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

const activeValidators = [
  mongoIdParam,
  body("active")
    .isBoolean()
    .withMessage("El campo active debe ser verdadero o falso"),
];

const upsertContentValidators = [
  param("key")
    .trim()
    .notEmpty()
    .withMessage("La clave de contenido es obligatoria"),
  body("value").optional({ nullable: true }).isString(),
  body("image").optional({ nullable: true }).isString(),
  body("type")
    .optional()
    .isIn(["text", "richtext", "image", "link"])
    .withMessage("El tipo debe ser text, richtext, image o link"),
];

const createProcessStepValidators = [
  body("title").trim().notEmpty().withMessage("El título es obligatorio"),
  body("description").optional({ nullable: true }).isString(),
  body("icon").optional({ nullable: true }).isString(),
  body("image").optional({ nullable: true }).isString(),
  body("order").optional().isInt(),
  body("active").optional().isBoolean(),
];

const updateProcessStepValidators = [
  mongoIdParam,
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El título no puede estar vacío"),
  body("description").optional({ nullable: true }).isString(),
  body("icon").optional({ nullable: true }).isString(),
  body("image").optional({ nullable: true }).isString(),
  body("order").optional().isInt(),
  body("active").optional().isBoolean(),
];

const createFaqValidators = [
  body("question").trim().notEmpty().withMessage("La pregunta es obligatoria"),
  body("answer").trim().notEmpty().withMessage("La respuesta es obligatoria"),
  body("order").optional().isInt(),
  body("published").optional().isBoolean(),
];

const updateFaqValidators = [
  mongoIdParam,
  body("question")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("La pregunta no puede estar vacía"),
  body("answer")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("La respuesta no puede estar vacía"),
  body("order").optional().isInt(),
  body("published").optional().isBoolean(),
];

const createTestimonialValidators = [
  body("name").trim().notEmpty().withMessage("El nombre es obligatorio"),
  body("text").trim().notEmpty().withMessage("El testimonio es obligatorio"),
  body("company").optional({ nullable: true }).isString(),
  body("logo").optional({ nullable: true }).isString(),
  body("order").optional().isInt(),
  body("published").optional().isBoolean(),
];

const updateTestimonialValidators = [
  mongoIdParam,
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El nombre no puede estar vacío"),
  body("text")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El testimonio no puede estar vacío"),
  body("company").optional({ nullable: true }).isString(),
  body("logo").optional({ nullable: true }).isString(),
  body("order").optional().isInt(),
  body("published").optional().isBoolean(),
];

const listPublishedTestimonialsValidators = [
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("limit debe ser un entero entre 1 y 100"),
];

const updateContactInfoValidators = [
  body("phone").optional({ nullable: true }).isString(),
  body("whatsapp").optional({ nullable: true }).isString(),
  body("email")
    .optional({ nullable: true })
    .custom((value) => {
      if (value === "" || value === null || value === undefined) {
        return true;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
        throw new Error("El correo no es válido. Corrige el formato e intenta de nuevo.");
      }
      return true;
    }),
  body("address").optional({ nullable: true }).isString(),
  body("hours").optional({ nullable: true }).isString(),
  body("socialLinks").optional({ nullable: true }).isObject(),
  body("mapCoords").optional({ nullable: true }).isObject(),
];

const idParamValidators = [mongoIdParam];

module.exports = {
  mongoIdParam,
  idParamValidators,
  orderDirectionValidators,
  publishValidators,
  activeValidators,
  upsertContentValidators,
  createProcessStepValidators,
  updateProcessStepValidators,
  createFaqValidators,
  updateFaqValidators,
  createTestimonialValidators,
  updateTestimonialValidators,
  listPublishedTestimonialsValidators,
  updateContactInfoValidators,
};
