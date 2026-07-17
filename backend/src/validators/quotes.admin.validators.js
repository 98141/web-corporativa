const { body, param, query } = require("express-validator");
const QuoteRequest = require("../models/QuoteRequest");

const listQuotesValidators = [
  query("page").optional().isInt({ min: 1 }).withMessage("page debe ser un entero positivo"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit debe estar entre 1 y 100"),
  query("status")
    .optional()
    .isIn(QuoteRequest.STATUS_VALUES)
    .withMessage("El estado no es válido"),
  query("assignedTo").optional().isMongoId().withMessage("assignedTo no es válido"),
  query("category").optional().isMongoId().withMessage("category no es válida"),
  query("from").optional().isISO8601().withMessage("from no es una fecha válida"),
  query("to").optional().isISO8601().withMessage("to no es una fecha válida"),
];

const quoteIdValidator = [
  param("id").isMongoId().withMessage("Identificador de solicitud inválido"),
];

const updateStatusValidators = [
  ...quoteIdValidator,
  body("status")
    .isIn(QuoteRequest.STATUS_VALUES)
    .withMessage("El estado no es válido"),
  body("comment")
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage("El comentario debe tener entre 5 y 500 caracteres"),
];

const addNoteValidators = [
  ...quoteIdValidator,
  body("text")
    .trim()
    .notEmpty()
    .withMessage("La nota es obligatoria")
    .isLength({ max: 1000 })
    .withMessage("La nota no puede superar 1000 caracteres"),
];

const assignValidators = [
  ...quoteIdValidator,
  body("userId").isMongoId().withMessage("El usuario asignado no es válido"),
];

const attachmentValidators = [
  ...quoteIdValidator,
  param("index").isInt({ min: 0 }).withMessage("Índice de adjunto inválido"),
];

module.exports = {
  listQuotesValidators,
  quoteIdValidator,
  updateStatusValidators,
  addNoteValidators,
  assignValidators,
  attachmentValidators,
};
