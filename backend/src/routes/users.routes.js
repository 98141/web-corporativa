const express = require("express");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createUserValidators,
  updateUserValidators,
  updatePasswordValidators,
  toggleActiveValidators,
} = require("../validators/users.validators");
const {
  listUsers,
  listAssignees,
  createUser,
  updateUser,
  updatePassword,
  toggleActive,
} = require("../controllers/users.controller");

const router = express.Router();

router.get(
  "/assignees",
  auth,
  authorize("admin", "superadmin"),
  listAssignees
);

router.use(auth, authorize("superadmin"));

router.get("/", listUsers);
router.post("/", createUserValidators, validate, createUser);
router.put("/:id", updateUserValidators, validate, updateUser);
router.patch("/:id/password", updatePasswordValidators, validate, updatePassword);
router.patch("/:id/active", toggleActiveValidators, validate, toggleActive);

module.exports = router;
