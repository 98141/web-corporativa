const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createServiceValidators,
  updateServiceValidators,
  orderDirectionValidators,
  publishValidators,
  idParamValidators,
} = require("../validators/catalog.validators");
const {
  listPublishedServices,
  getServiceBySlug,
  listAllServices,
  createService,
  updateService,
  updateServicePublish,
  updateServiceOrder,
  deleteService,
} = require("../controllers/services.controller");

const router = express.Router();
const adminOnly = [auth, authorize("admin", "superadmin")];

router.get("/", listPublishedServices);
router.get("/slug/:slug", getServiceBySlug);
router.get("/all", ...adminOnly, listAllServices);
router.post("/", ...adminOnly, createServiceValidators, validate, createService);
router.put("/:id", ...adminOnly, updateServiceValidators, validate, updateService);
router.patch(
  "/:id/publish",
  ...adminOnly,
  publishValidators,
  validate,
  updateServicePublish
);
router.patch(
  "/:id/order",
  ...adminOnly,
  orderDirectionValidators,
  validate,
  updateServiceOrder
);
router.delete(
  "/:id",
  ...adminOnly,
  idParamValidators,
  validate,
  deleteService
);

module.exports = router;
