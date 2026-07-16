const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createFaqValidators,
  updateFaqValidators,
  orderDirectionValidators,
  publishValidators,
  idParamValidators,
} = require("../validators/content.validators");
const {
  listPublishedFaqs,
  listAllFaqs,
  createFaq,
  updateFaq,
  updateFaqPublish,
  updateFaqOrder,
  deleteFaq,
} = require("../controllers/faqs.controller");

const router = express.Router();
const adminOnly = [auth, authorize("admin", "superadmin")];

router.get("/", listPublishedFaqs);
router.get("/all", ...adminOnly, listAllFaqs);
router.post("/", ...adminOnly, createFaqValidators, validate, createFaq);
router.put("/:id", ...adminOnly, updateFaqValidators, validate, updateFaq);
router.patch(
  "/:id/publish",
  ...adminOnly,
  publishValidators,
  validate,
  updateFaqPublish
);
router.patch(
  "/:id/order",
  ...adminOnly,
  orderDirectionValidators,
  validate,
  updateFaqOrder
);
router.delete("/:id", ...adminOnly, idParamValidators, validate, deleteFaq);

module.exports = router;
