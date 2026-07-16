const express = require("express");
const healthRoutes = require("./health.routes");
const authRoutes = require("./auth.routes");
const usersRoutes = require("./users.routes");
const categoriesRoutes = require("./categories.routes");
const productsRoutes = require("./products.routes");
const quotesRoutes = require("./quotes.routes");

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/categories", categoriesRoutes);
router.use("/products", productsRoutes);
router.use("/quotes", quotesRoutes);

module.exports = router;
