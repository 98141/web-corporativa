const express = require("express");
const { PRESENTATIONS } = require("../config/presentations");
const { success } = require("../utils/apiResponse");

const router = express.Router();

router.get("/presentations", (_req, res) =>
  success(res, PRESENTATIONS, "Presentaciones obtenidas correctamente")
);

module.exports = router;
