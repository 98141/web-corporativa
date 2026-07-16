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
      "Formato no permitido. Usa PDF, JPG, PNG o WEBP."
    );
    error.statusCode = 400;
    error.uploadKind = "attachment";
    error.maxFileSizeMb = 5;
    error.maxFiles = 3;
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

quoteUpload.uploadKind = "attachment";
quoteUpload.maxFileSizeMb = 5;
quoteUpload.maxFiles = 3;

// La extensión y el mimetype ya validados en fileFilter son metadata que
// declara el cliente; esta comprobación lee los primeros bytes reales del
// archivo en disco para confirmar que el contenido coincide con lo declarado.
const SIGNATURES = [
  { extensions: [".pdf"], check: (buffer) => buffer.toString("latin1", 0, 4) === "%PDF" },
  {
    extensions: [".jpg", ".jpeg"],
    check: (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  },
  {
    extensions: [".png"],
    check: (buffer) =>
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  {
    extensions: [".webp"],
    check: (buffer) =>
      buffer.toString("latin1", 0, 4) === "RIFF" && buffer.toString("latin1", 8, 12) === "WEBP",
  },
];

function matchesSignature(extension, buffer) {
  const rule = SIGNATURES.find((item) => item.extensions.includes(extension));
  return Boolean(rule && rule.check(buffer));
}

function verifyUploadedFiles(files = []) {
  return files.every((file) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    const fd = fs.openSync(file.path, "r");
    const buffer = Buffer.alloc(12);
    fs.readSync(fd, buffer, 0, 12, 0);
    fs.closeSync(fd);

    return matchesSignature(extension, buffer);
  });
}

function removeUploadedFiles(files = []) {
  files.forEach((file) => {
    fs.unlink(file.path, () => {});
  });
}

module.exports = {
  quoteUpload,
  UPLOAD_DIR,
  ALLOWED_EXTENSIONS,
  ALLOWED_MIMETYPES,
  verifyUploadedFiles,
  removeUploadedFiles,
};
