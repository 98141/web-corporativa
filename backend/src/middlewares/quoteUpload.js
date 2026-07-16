const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");
const sharp = require("sharp");
const { scanBuffer } = require("../services/scan.service");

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

const storage = multer.memoryStorage();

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

const DETECTED_TYPES = {
  jpg: { extensions: [".jpg", ".jpeg"], mimetypes: ["image/jpeg"] },
  png: { extensions: [".png"], mimetypes: ["image/png"] },
  webp: { extensions: [".webp"], mimetypes: ["image/webp"] },
  pdf: { extensions: [".pdf"], mimetypes: ["application/pdf"] },
};

async function detectFileType(buffer) {
  const { fileTypeFromBuffer } = await import("file-type");
  return fileTypeFromBuffer(buffer);
}

function matchesDeclaredType(file, detected) {
  const rule = DETECTED_TYPES[detected?.ext];
  if (!rule) {
    return false;
  }

  const extension = path.extname(file.originalname || "").toLowerCase();
  const mimetype = String(file.mimetype || "").toLowerCase();
  return (
    rule.extensions.includes(extension) &&
    rule.mimetypes.includes(mimetype) &&
    detected.mime === rule.mimetypes[0]
  );
}

async function sanitizeImage(buffer, ext) {
  const pipeline = sharp(buffer, { failOn: "error" }).rotate();

  if (ext === "jpg") {
    return pipeline.jpeg({ quality: 90 }).toBuffer();
  }
  if (ext === "png") {
    return pipeline.png().toBuffer();
  }
  return pipeline.webp({ quality: 90 }).toBuffer();
}

/**
 * Valida magic bytes con file-type, escanea (opcional), re-codifica imágenes
 * y recién entonces persiste los adjuntos en uploads/quotes.
 */
async function sanitizeUploadedFiles(files = []) {
  ensureUploadDir();
  const persisted = [];

  try {
    for (const file of files) {
      const detected = await detectFileType(file.buffer);
      if (!matchesDeclaredType(file, detected)) {
        const error = new Error(
          "El archivo no corresponde a su formato declarado. Usa un JPG, PNG, WEBP o PDF real e intenta de nuevo."
        );
        error.statusCode = 400;
        throw error;
      }

      let scanResult;
      try {
        scanResult = await scanBuffer(file.buffer);
      } catch (scanError) {
        const error = new Error(
          "No fue posible verificar el archivo con el antivirus. Intenta de nuevo en unos minutos."
        );
        error.statusCode = 503;
        error.cause = scanError;
        throw error;
      }

      if (!scanResult.clean) {
        const error = new Error("El archivo fue rechazado por seguridad");
        error.statusCode = 400;
        throw error;
      }

      const outputBuffer =
        detected.ext === "pdf"
          ? file.buffer
          : await sanitizeImage(file.buffer, detected.ext);
      const extension = detected.ext === "jpg" ? ".jpg" : `.${detected.ext}`;
      const filename = `${crypto.randomBytes(16).toString("hex")}${extension}`;
      const outputPath = path.join(UPLOAD_DIR, filename);

      await fs.promises.writeFile(outputPath, outputBuffer);
      persisted.push(outputPath);

      file.filename = filename;
      file.path = filename;
      file.mimetype = detected.mime;
      file.size = outputBuffer.length;
      delete file.buffer;
    }

    return files;
  } catch (error) {
    persisted.forEach((filePath) => fs.unlink(filePath, () => {}));
    throw error;
  }
}

function removeUploadedFiles(files = []) {
  files.forEach((file) => {
    if (!file.path) {
      return;
    }
    const filePath = path.isAbsolute(file.path)
      ? file.path
      : path.join(UPLOAD_DIR, file.path);
    fs.unlink(filePath, () => {});
  });
}

module.exports = {
  quoteUpload,
  UPLOAD_DIR,
  ALLOWED_EXTENSIONS,
  ALLOWED_MIMETYPES,
  sanitizeUploadedFiles,
  removeUploadedFiles,
};
