const express = require("express");
const healthRoutes = require("./health.routes");
const authRoutes = require("./auth.routes");
const usersRoutes = require("./users.routes");
const categoriesRoutes = require("./categories.routes");
const productsRoutes = require("./products.routes");
const servicesRoutes = require("./services.routes");
const quotesRoutes = require("./quotes.routes");
const uploadsRoutes = require("./uploads.routes");

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/categories", categoriesRoutes);
router.use("/products", productsRoutes);
router.use("/services", servicesRoutes);
router.use("/quotes", quotesRoutes);
router.use("/uploads", uploadsRoutes);

module.exports = router;
