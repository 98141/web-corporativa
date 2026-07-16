const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const sharp = require("sharp");
const {
  UPLOAD_DIR,
  ensureUploadDir,
  removeUploadedFile,
} = require("../middlewares/imageUpload");
const {
  isCloudinaryEnabled,
  uploadImageBuffer,
  avatarDeliveryUrl,
  destroyImage,
} = require("../config/cloudinary");
const {
  extractCloudinaryPublicId,
  isLocalUploadsUrl,
} = require("../utils/cloudinaryPublicId");

async function squareAvatarBuffer(buffer, extension) {
  const pipeline = sharp(buffer, { failOn: "error" })
    .rotate()
    .resize(200, 200, {
      fit: "cover",
      position: "attention",
    });

  if (extension === "jpg") {
    return pipeline.jpeg({ quality: 90 }).toBuffer();
  }
  if (extension === "png") {
    return pipeline.png().toBuffer();
  }
  return pipeline.webp({ quality: 90 }).toBuffer();
}

async function saveAvatar(file) {
  const extension = file.detectedExtension || "jpg";
  const sanitized = await squareAvatarBuffer(file.buffer, extension);
  const randomId = crypto.randomBytes(16).toString("hex");

  if (isCloudinaryEnabled()) {
    const result = await uploadImageBuffer(sanitized, randomId, {
      folder: "naisad/avatars",
    });
    return avatarDeliveryUrl(result.public_id);
  }

  ensureUploadDir();
  const filename = `avatar-${randomId}.${extension}`;
  await fs.promises.writeFile(path.join(UPLOAD_DIR, filename), sanitized);
  return `/uploads/images/${filename}`;
}

async function removeAvatar(url) {
  if (!url) {
    return;
  }

  try {
    const publicId = extractCloudinaryPublicId(url);
    if (publicId && isCloudinaryEnabled()) {
      await destroyImage(publicId);
      return;
    }

    if (isLocalUploadsUrl(url)) {
      const filename = path.basename(String(url).split("?")[0]);
      if (filename.startsWith("avatar-")) {
        removeUploadedFile(path.join(UPLOAD_DIR, filename));
      }
    }
  } catch (error) {
    console.error("[avatar] No se pudo eliminar el avatar anterior:", error.message);
  }
}

module.exports = {
  saveAvatar,
  removeAvatar,
};
