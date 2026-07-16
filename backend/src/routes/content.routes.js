const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { upsertContentValidators } = require("../validators/content.validators");
const {
  listContent,
  upsertContent,
} = require("../controllers/content.controller");

const router = express.Router();
const adminOnly = [auth, authorize("admin", "superadmin")];

router.get("/", listContent);
router.put(
  "/:key",
  ...adminOnly,
  upsertContentValidators,
  validate,
  upsertContent
);

module.exports = router;
