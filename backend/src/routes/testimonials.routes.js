const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createTestimonialValidators,
  updateTestimonialValidators,
  orderDirectionValidators,
  publishValidators,
  idParamValidators,
  listPublishedTestimonialsValidators,
} = require("../validators/content.validators");
const {
  listPublishedTestimonials,
  listAllTestimonials,
  createTestimonial,
  updateTestimonial,
  updateTestimonialPublish,
  updateTestimonialOrder,
  deleteTestimonial,
} = require("../controllers/testimonials.controller");

const router = express.Router();
const adminOnly = [auth, authorize("admin", "superadmin")];

router.get(
  "/",
  listPublishedTestimonialsValidators,
  validate,
  listPublishedTestimonials
);
router.get("/all", ...adminOnly, listAllTestimonials);
router.post(
  "/",
  ...adminOnly,
  createTestimonialValidators,
  validate,
  createTestimonial
);
router.put(
  "/:id",
  ...adminOnly,
  updateTestimonialValidators,
  validate,
  updateTestimonial
);
router.patch(
  "/:id/publish",
  ...adminOnly,
  publishValidators,
  validate,
  updateTestimonialPublish
);
router.patch(
  "/:id/order",
  ...adminOnly,
  orderDirectionValidators,
  validate,
  updateTestimonialOrder
);
router.delete(
  "/:id",
  ...adminOnly,
  idParamValidators,
  validate,
  deleteTestimonial
);

module.exports = router;
