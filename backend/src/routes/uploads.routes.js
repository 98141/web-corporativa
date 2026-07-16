const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const { imageUpload } = require("../middlewares/imageUpload");
const { uploadImage, deleteImage } = require("../controllers/uploads.controller");
const { fail } = require("../utils/apiResponse");
const { mapMulterError } = require("../utils/errorMessages");

const router = express.Router();

const uploadContext = {
  kind: "image",
  maxFileSizeMb: 7,
  maxFiles: 1,
};

const adminOnly = [auth, authorize("admin", "superadmin")];

function handleMulterError(error, _req, res, next) {
  if (!error) {
    return next();
  }

  const mapped = mapMulterError(error, uploadContext);
  return fail(res, mapped.message, mapped.statusCode);
}

router.post(
  "/",
  ...adminOnly,
  (req, res, next) => {
    imageUpload.single("image")(req, res, (error) => {
      handleMulterError(error, req, res, next);
    });
  },
  uploadImage
);

router.delete("/", ...adminOnly, deleteImage);

module.exports = router;
