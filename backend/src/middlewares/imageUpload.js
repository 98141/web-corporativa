const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");

const UPLOAD_DIR = path.join(__dirname, "../../uploads/images");

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_MIMETYPES = new Set([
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
      "Formato no permitido. Usa JPG, PNG o WEBP."
    );
    error.statusCode = 400;
    error.uploadKind = "image";
    error.maxFileSizeMb = 3;
    return cb(error);
  }

  return cb(null, true);
}

const imageUpload = multer({
  storage,
  fileFilter,
  limits: {
    files: 1,
    fileSize: 3 * 1024 * 1024,
  },
});

imageUpload.uploadKind = "image";
imageUpload.maxFileSizeMb = 3;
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
