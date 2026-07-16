const express = require("express");
const { listPublishedProducts } = require("../controllers/products.controller");

const router = express.Router();

router.get("/", listPublishedProducts);

module.exports = router;
