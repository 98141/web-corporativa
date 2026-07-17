const express = require("express");
const healthRoutes = require("./health.routes");
const authRoutes = require("./auth.routes");
const usersRoutes = require("./users.routes");
const categoriesRoutes = require("./categories.routes");
const productsRoutes = require("./products.routes");
const servicesRoutes = require("./services.routes");
const quotesRoutes = require("./quotes.routes");
const uploadsRoutes = require("./uploads.routes");
const contentRoutes = require("./content.routes");
const processStepsRoutes = require("./processSteps.routes");
const faqsRoutes = require("./faqs.routes");
const testimonialsRoutes = require("./testimonials.routes");
const contactInfoRoutes = require("./contactInfo.routes");
const configRoutes = require("./config.routes");
const aboutSectionsRoutes = require("./aboutSections.routes");

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/categories", categoriesRoutes);
router.use("/products", productsRoutes);
router.use("/services", servicesRoutes);
router.use("/quotes", quotesRoutes);
router.use("/uploads", uploadsRoutes);
router.use("/content", contentRoutes);
router.use("/process-steps", processStepsRoutes);
router.use("/faqs", faqsRoutes);
router.use("/testimonials", testimonialsRoutes);
router.use("/contact-info", contactInfoRoutes);
router.use("/config", configRoutes);
router.use("/about-sections", aboutSectionsRoutes);

module.exports = router;
