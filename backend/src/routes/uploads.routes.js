const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const { imageUpload } = require("../middlewares/imageUpload");
const { uploadImage } = require("../controllers/uploads.controller");
const { fail } = require("../utils/apiResponse");
const { mapMulterError } = require("../utils/errorMessages");

const router = express.Router();

const uploadContext = {
  kind: "image",
  maxFileSizeMb: 3,
  maxFiles: 1,
};

function handleMulterError(error, _req, res, next) {
  if (!error) {
    return next();
  }

  const mapped = mapMulterError(error, uploadContext);
  return fail(res, mapped.message, mapped.statusCode);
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
