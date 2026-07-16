const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const routes = require("./routes");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");
const sanitizeMongo = require("./middlewares/sanitizeMongo");

const app = express();

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const imagesDir = path.join(__dirname, "../uploads/images");

app.use(helmet());
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(sanitizeMongo);
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    message: "Demasiadas solicitudes. Intente más tarde",
  },
});

app.use(globalLimiter);
app.use("/api", routes);

// Catálogo: imágenes públicas. Adjuntos de cotizaciones siguen protegidos.
app.use(
  "/uploads/images",
  express.static(imagesDir, {
    setHeaders(res) {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    },
  })
);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
