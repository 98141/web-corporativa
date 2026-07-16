const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createProcessStepValidators,
  updateProcessStepValidators,
  orderDirectionValidators,
  activeValidators,
} = require("../validators/content.validators");
const {
  listActiveProcessSteps,
  listAllProcessSteps,
  createProcessStep,
  updateProcessStep,
  updateProcessStepOrder,
  updateProcessStepActive,
} = require("../controllers/processSteps.controller");

const router = express.Router();
const adminOnly = [auth, authorize("admin", "superadmin")];

router.get("/", listActiveProcessSteps);
router.get("/all", ...adminOnly, listAllProcessSteps);
router.post(
  "/",
  ...adminOnly,
  createProcessStepValidators,
  validate,
  createProcessStep
);
router.put(
  "/:id",
  ...adminOnly,
  updateProcessStepValidators,
  validate,
  updateProcessStep
);
router.patch(
  "/:id/order",
  ...adminOnly,
  orderDirectionValidators,
  validate,
  updateProcessStepOrder
);
router.patch(
  "/:id/active",
  ...adminOnly,
  activeValidators,
  validate,
  updateProcessStepActive
);

module.exports = router;
