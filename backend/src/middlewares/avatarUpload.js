const path = require("path");
const multer = require("multer");

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_MIMETYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const DETECTED_TYPES = {
  jpg: { extensions: [".jpg", ".jpeg"], mime: "image/jpeg" },
  png: { extensions: [".png"], mime: "image/png" },
  webp: { extensions: [".webp"], mime: "image/webp" },
};

function fileFilter(_req, file, callback) {
  const extension = path.extname(file.originalname || "").toLowerCase();
  const mimetype = String(file.mimetype || "").toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(extension) || !ALLOWED_MIMETYPES.has(mimetype)) {
    const error = new Error("Formato no permitido. Usa JPG, PNG o WEBP.");
    error.statusCode = 400;
    error.uploadKind = "image";
    error.maxFileSizeMb = 3;
    return callback(error);
  }

  return callback(null, true);
}

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    files: 1,
    fileSize: 3 * 1024 * 1024,
  },
});

async function verifyAvatarMagicBytes(file) {
  if (!file?.buffer?.length) {
    return false;
  }

  const { fileTypeFromBuffer } = await import("file-type");
  const detected = await fileTypeFromBuffer(file.buffer);
  const rule = DETECTED_TYPES[detected?.ext];
  const extension = path.extname(file.originalname || "").toLowerCase();

  if (
    !rule ||
    !rule.extensions.includes(extension) ||
    rule.mime !== String(file.mimetype || "").toLowerCase() ||
    rule.mime !== detected.mime
  ) {
    return false;
  }

  file.detectedExtension = detected.ext === "jpg" ? "jpg" : detected.ext;
  file.mimetype = detected.mime;
  return true;
}

module.exports = {
  avatarUpload,
  verifyAvatarMagicBytes,
};
