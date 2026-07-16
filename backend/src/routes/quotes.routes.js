const express = require("express");
const rateLimit = require("express-rate-limit");
const validate = require("../middlewares/validate");
const nestMultipartBody = require("../middlewares/nestMultipartBody");
const {
  quoteUpload,
  verifyUploadedFiles,
  removeUploadedFiles,
} = require("../middlewares/quoteUpload");
const { auth, authorize } = require("../middlewares/auth");
const { fail } = require("../utils/apiResponse");
const { createQuoteValidators } = require("../validators/quotes.validators");
const {
  listQuotesValidators,
  quoteIdValidator,
  updateStatusValidators,
  addNoteValidators,
  assignValidators,
  attachmentValidators,
} = require("../validators/quotes.admin.validators");
const {
  createQuote,
  listQuotes,
  getQuoteStats,
  getQuoteById,
  updateQuoteStatus,
  addQuoteNote,
  assignQuote,
  downloadQuoteAttachment,
  exportQuotes,
} = require("../controllers/quotes.controller");

const router = express.Router();

const quoteLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return fail(
      res,
      "Has enviado varias solicitudes. Intenta de nuevo en unos minutos.",
      429
    );
  },
});

function handleQuoteUpload(req, res, next) {
  quoteUpload.array("attachments", 3)(req, res, (error) => {
    if (error) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return fail(res, "Cada archivo no puede superar 5 MB", 400);
      }

      if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
        return fail(res, "Puedes adjuntar máximo 3 archivos", 400);
      }

      return fail(
        res,
        error.message || "No fue posible procesar los archivos",
        error.statusCode || 400
      );
    }

    if (req.files?.length && !verifyUploadedFiles(req.files)) {
      removeUploadedFiles(req.files);
      return fail(res, "Uno de los archivos no coincide con el tipo declarado", 400);
    }

    return next();
  });
}

router.post(
  "/",
  quoteLimiter,
  handleQuoteUpload,
  nestMultipartBody,
  createQuoteValidators,
  validate,
  createQuote
);

router.get("/", auth, listQuotesValidators, validate, listQuotes);
router.get("/stats", auth, getQuoteStats);
router.get(
  "/export",
  auth,
  authorize("admin", "superadmin"),
  listQuotesValidators,
  validate,
  exportQuotes
);

router.get(
  "/:id/attachments/:index",
  auth,
  attachmentValidators,
  validate,
  downloadQuoteAttachment
);
router.patch(
  "/:id/status",
  auth,
  updateStatusValidators,
  validate,
  updateQuoteStatus
);
router.post("/:id/notes", auth, addNoteValidators, validate, addQuoteNote);
router.patch(
  "/:id/assign",
  auth,
  authorize("admin", "superadmin"),
  assignValidators,
  validate,
  assignQuote
);
router.get("/:id", auth, quoteIdValidator, validate, getQuoteById);

module.exports = router;
