const express = require("express");
const rateLimit = require("express-rate-limit");
const { auth } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { fail } = require("../utils/apiResponse");
const {
  loginValidators,
  updateOwnPasswordValidators,
} = require("../validators/auth.validators");
const {
  avatarUpload,
  verifyAvatarMagicBytes,
} = require("../middlewares/avatarUpload");
const { mapMulterError } = require("../utils/errorMessages");
const {
  login,
  me,
  updateOwnPassword,
  updateOwnAvatar,
} = require("../controllers/auth.controller");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return fail(
      res,
      "Demasiados intentos de inicio de sesión. Intente de nuevo en 15 minutos",
      429
    );
  },
});

function handleAvatarUpload(req, res, next) {
  avatarUpload.single("avatar")(req, res, async (error) => {
    if (error) {
      const mapped = mapMulterError(error, {
        kind: "image",
        maxFileSizeMb: 3,
        maxFiles: 1,
      });
      return fail(res, mapped.message, mapped.statusCode);
    }

    try {
      if (req.file && !(await verifyAvatarMagicBytes(req.file))) {
        return fail(
          res,
          "El archivo no corresponde a su formato declarado. Usa un JPG, PNG o WEBP real e intenta de nuevo.",
          400
        );
      }

      return next();
    } catch (verifyError) {
      return next(verifyError);
    }
  });
}

router.post("/login", loginLimiter, loginValidators, validate, login);
router.get("/me", auth, me);
router.patch(
  "/me/password",
  auth,
  updateOwnPasswordValidators,
  validate,
  updateOwnPassword
);
router.patch("/me/avatar", auth, handleAvatarUpload, updateOwnAvatar);

module.exports = router;
