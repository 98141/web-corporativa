const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const routes = require("./routes");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");
const sanitizeMongo = require("./middlewares/sanitizeMongo");
const { getSitemap, getRobots } = require("./controllers/seo.controller");

const app = express();

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const imagesDir = path.join(__dirname, "../uploads/images");

// Detrás de un reverse proxy (producción), TRUST_PROXY debe indicar los saltos
// confiables (ej. "1") para que req.ip y express-rate-limit usen la IP real del
// cliente en vez de la del proxy. Sin proxy (desarrollo local), se deja sin
// configurar: valor por defecto de Express (no confía en X-Forwarded-For).
const trustProxy = process.env.TRUST_PROXY;
if (trustProxy) {
  const numericHops = Number(trustProxy);
  app.set("trust proxy", Number.isNaN(numericHops) ? trustProxy : numericHops);
}

// Helmet desactiva X-Powered-By; lo reforzamos explícitamente.
app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        objectSrc: ["'none'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https://res.cloudinary.com"],
        // /uploads se sirve en el mismo origen del API (o detrás del mismo proxy).
        // Google Maps embed (Contacto).
        frameSrc: [
          "'self'",
          "https://maps.google.com",
          "https://www.google.com",
        ],
        connectSrc: ["'self'", clientUrl],
        formAction: ["'self'"],
        upgradeInsecureRequests: null,
      },
    },
    // SPA en origen distinto (Vite) carga /uploads desde el API.
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(compression());
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(sanitizeMongo);

// Morgan: formatos estándar no incluyen Authorization ni body (sin passwords/tokens).
if (process.env.NODE_ENV === "production") {
  app.use(morgan("combined"));
} else {
  app.use(morgan("dev"));
}

const apiLimiter = rateLimit({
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

// SEO técnico (público, fuera de /api — sin rate limit de API)
app.get("/sitemap.xml", getSitemap);
app.get("/robots.txt", getRobots);

// API: sin caché + rate limit global moderado (login/quotes tienen límites más estrictos)
app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
app.use("/api", apiLimiter, routes);

// Catálogo: imágenes públicas. Nombres aleatorios → cache largo + immutable.
app.use(
  "/uploads/images",
  express.static(imagesDir, {
    maxAge: "365d",
    immutable: true,
    setHeaders(res) {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    },
  })
);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
