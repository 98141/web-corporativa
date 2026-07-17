const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createSectionValidators,
  updateSectionValidators,
  orderValidators,
  activeValidators,
  idValidator,
} = require("../validators/aboutSections.validators");
const {
  listActiveSections,
  listAllSections,
  createSection,
  updateSection,
  updateSectionOrder,
  updateSectionActive,
  deleteSection,
} = require("../controllers/aboutSections.controller");

const router = express.Router();
const adminOnly = [auth, authorize("admin", "superadmin")];

router.get("/", listActiveSections);
router.get("/all", ...adminOnly, listAllSections);
router.post(
  "/",
  ...adminOnly,
  createSectionValidators,
  validate,
  createSection
);
router.put(
  "/:id",
  ...adminOnly,
  updateSectionValidators,
  validate,
  updateSection
);
router.patch(
  "/:id/order",
  ...adminOnly,
  orderValidators,
  validate,
  updateSectionOrder
);
router.patch(
  "/:id/active",
  ...adminOnly,
  activeValidators,
  validate,
  updateSectionActive
);
router.delete(
  "/:id",
  ...adminOnly,
  idValidator,
  validate,
  deleteSection
);

module.exports = router;
