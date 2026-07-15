const express = require("express");
const rateLimit = require("express-rate-limit");
const { auth } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { fail } = require("../utils/apiResponse");
const { loginValidators } = require("../validators/auth.validators");
const { login, me } = require("../controllers/auth.controller");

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

router.post("/login", loginLimiter, loginValidators, validate, login);
router.get("/me", auth, me);

module.exports = router;
