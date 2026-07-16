const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");

const UPLOAD_DIR = path.join(__dirname, "../../uploads/quotes");

const ALLOWED_EXTENSIONS = new Set([".pdf", ".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_MIMETYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function ensureUploadDir() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    try {
      ensureUploadDir();
      cb(null, UPLOAD_DIR);
    } catch (error) {
      cb(error);
    }
  },
  filename(_req, file, cb) {
    const extension = path.extname(file.originalname || "").toLowerCase();
    const randomName = `${crypto.randomBytes(16).toString("hex")}${extension}`;
    cb(null, randomName);
  },
});

function fileFilter(_req, file, cb) {
  const extension = path.extname(file.originalname || "").toLowerCase();
  const mimetype = String(file.mimetype || "").toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(extension) || !ALLOWED_MIMETYPES.has(mimetype)) {
    const error = new Error(
      "Solo se permiten archivos PDF, JPG, PNG o WEBP"
    );
    error.statusCode = 400;
    return cb(error);
  }

  return cb(null, true);
}

const quoteUpload = multer({
  storage,
  fileFilter,
  limits: {
    files: 3,
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = {
  quoteUpload,
  UPLOAD_DIR,
  ALLOWED_EXTENSIONS,
  ALLOWED_MIMETYPES,
};
