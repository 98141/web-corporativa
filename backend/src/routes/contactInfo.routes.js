const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  updateContactInfoValidators,
} = require("../validators/content.validators");
const {
  getContactInfo,
  updateContactInfo,
} = require("../controllers/contactInfo.controller");

const router = express.Router();
const adminOnly = [auth, authorize("admin", "superadmin")];

router.get("/", getContactInfo);
router.put(
  "/",
  ...adminOnly,
  updateContactInfoValidators,
  validate,
  updateContactInfo
);

module.exports = router;
