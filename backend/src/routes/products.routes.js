const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createProductValidators,
  updateProductValidators,
  orderDirectionValidators,
  publishValidators,
  featureValidators,
  idParamValidators,
  listProductsQuery,
} = require("../validators/catalog.validators");
const {
  listPublishedProducts,
  getProductBySlug,
  listAllProducts,
  createProduct,
  updateProduct,
  updateProductPublish,
  updateProductFeature,
  updateProductOrder,
  deleteProduct,
} = require("../controllers/products.controller");

const router = express.Router();
const adminOnly = [auth, authorize("admin", "superadmin")];

router.get("/", listProductsQuery, validate, listPublishedProducts);
router.get("/slug/:slug", getProductBySlug);
router.get("/all", ...adminOnly, listProductsQuery, validate, listAllProducts);
router.post("/", ...adminOnly, createProductValidators, validate, createProduct);
router.put("/:id", ...adminOnly, updateProductValidators, validate, updateProduct);
router.patch(
  "/:id/publish",
  ...adminOnly,
  publishValidators,
  validate,
  updateProductPublish
);
router.patch(
  "/:id/feature",
  ...adminOnly,
  featureValidators,
  validate,
  updateProductFeature
);
router.patch(
  "/:id/order",
  ...adminOnly,
  orderDirectionValidators,
  validate,
  updateProductOrder
);
router.delete(
  "/:id",
  ...adminOnly,
  idParamValidators,
  validate,
  deleteProduct
);

module.exports = router;
