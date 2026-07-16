const path = require("path");
const fs = require("fs");
const multer = require("multer");

const UPLOAD_DIR = path.join(__dirname, "../../uploads/images");

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".JPEG", ".png", ".webp"]);
const ALLOWED_MIMETYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function ensureUploadDir() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Memoria en vez de disco: sharp procesa req.file.buffer directamente y el
// controlador escribe a disco solo el resultado ya final. Evita reabrir en
// disco el archivo recién escrito por Multer, que en Windows puede fallar
// (antivirus/OneDrive reteniendo brevemente el archivo nuevo) con
// "UNKNOWN: unknown error, open ...".
const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  const extension = path.extname(file.originalname || "").toLowerCase();
  const mimetype = String(file.mimetype || "").toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(extension) || !ALLOWED_MIMETYPES.has(mimetype)) {
    const error = new Error(
      "Formato no permitido. Usa JPG, PNG o WEBP."
    );
    error.statusCode = 400;
    error.uploadKind = "image";
    error.maxFileSizeMb = 7;
    return cb(error);
  }

  return cb(null, true);
}

const imageUpload = multer({
  storage,
  fileFilter,
  limits: {
    files: 1,
    fileSize: 7 * 1024 * 1024,
  },
});

imageUpload.uploadKind = "image";
imageUpload.maxFileSizeMb = 7;
imageUpload.maxFiles = 1;

function removeUploadedFile(filePath) {
  if (!filePath) {
    return;
  }

  fs.unlink(filePath, () => {});
}

module.exports = {
  imageUpload,
  UPLOAD_DIR,
  ALLOWED_EXTENSIONS,
  ALLOWED_MIMETYPES,
  ensureUploadDir,
  removeUploadedFile,
};
