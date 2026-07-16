const express = require("express");
const { listActiveCategories } = require("../controllers/categories.controller");

const router = express.Router();

router.get("/", listActiveCategories);

module.exports = router;
