const express = require("express");
const rateLimit = require("express-rate-limit");
const validate = require("../middlewares/validate");
const nestMultipartBody = require("../middlewares/nestMultipartBody");
const {
  quoteUpload,
  sanitizeUploadedFiles,
  removeUploadedFiles,
} = require("../middlewares/quoteUpload");
const { auth, authorize } = require("../middlewares/auth");
const { fail } = require("../utils/apiResponse");
const { mapMulterError } = require("../utils/errorMessages");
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
  viewQuoteAttachment,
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

const attachmentContext = {
  kind: "attachment",
  maxFileSizeMb: 5,
  maxFiles: 3,
};

function handleQuoteUpload(req, res, next) {
  quoteUpload.array("attachments", 3)(req, res, async (error) => {
    if (error) {
      const mapped = mapMulterError(error, attachmentContext);
      return fail(res, mapped.message, mapped.statusCode);
    }

    try {
      if (req.files?.length) {
        await sanitizeUploadedFiles(req.files);
        req.quoteAttachmentsPersisted = true;
        res.on("finish", () => {
          if (!req.quoteAttachmentsCommitted) {
            removeUploadedFiles(req.files);
          }
        });
      }
    } catch (sanitizeError) {
      removeUploadedFiles(req.files);
      return fail(
        res,
        sanitizeError.message ||
          "No se pudo verificar el archivo. Usa PDF, JPG, PNG o WEBP reales e intenta de nuevo.",
        sanitizeError.statusCode || 400
      );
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
  "/:id/attachments/:index/view",
  auth,
  attachmentValidators,
  validate,
  viewQuoteAttachment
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
