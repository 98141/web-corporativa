const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createCategoryValidators,
  updateCategoryValidators,
  orderDirectionValidators,
  activeValidators,
} = require("../validators/catalog.validators");
const {
  listActiveCategories,
  listAllCategories,
  createCategory,
  updateCategory,
  updateCategoryOrder,
  updateCategoryActive,
} = require("../controllers/categories.controller");

const router = express.Router();
const adminOnly = [auth, authorize("admin", "superadmin")];

router.get("/", listActiveCategories);
router.get("/all", ...adminOnly, listAllCategories);
router.post("/", ...adminOnly, createCategoryValidators, validate, createCategory);
router.put(
  "/:id",
  ...adminOnly,
  updateCategoryValidators,
  validate,
  updateCategory
);
router.patch(
  "/:id/order",
  ...adminOnly,
  orderDirectionValidators,
  validate,
  updateCategoryOrder
);
router.patch(
  "/:id/active",
  ...adminOnly,
  activeValidators,
  validate,
  updateCategoryActive
);

module.exports = router;
