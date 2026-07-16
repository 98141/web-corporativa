const express = require("express");
const { success } = require("../utils/apiResponse");

const router = express.Router();

router.get("/", (req, res) => {
  return success(
    res,
    {
      status: "ok",
      uptime: process.uptime(),
    },
    "API en funcionamiento"
  );
});

module.exports = router;
