const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const { imageUpload } = require("../middlewares/imageUpload");
const { uploadImage } = require("../controllers/uploads.controller");
const { fail } = require("../utils/apiResponse");

const router = express.Router();

function handleMulterError(error, _req, res, next) {
  if (!error) {
    return next();
  }

  if (error instanceof require("multer").MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return fail(res, "La imagen no puede superar 3 MB", 400);
    }

    if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
      return fail(res, "Solo se permite una imagen por petición", 400);
    }

    return fail(res, "Error al subir el archivo", 400);
  }

  if (error.statusCode === 400) {
    return fail(res, error.message, 400);
  }

  return next(error);
}

router.post(
  "/",
  auth,
  authorize("admin", "superadmin"),
  (req, res, next) => {
    imageUpload.single("image")(req, res, (error) => {
      handleMulterError(error, req, res, next);
    });
  },
  uploadImage
);

module.exports = router;
