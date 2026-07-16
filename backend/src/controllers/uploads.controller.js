const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { success, fail } = require("../utils/apiResponse");
const {
  UPLOAD_DIR,
  ensureUploadDir,
  removeUploadedFile,
} = require("../middlewares/imageUpload");
const {
  isCloudinaryEnabled,
  uploadImageBuffer,
  deliveryUrl,
  destroyImage,
} = require("../config/cloudinary");
const {
  extractCloudinaryPublicId,
  isLocalUploadsUrl,
} = require("../utils/cloudinaryPublicId");

async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return fail(
        res,
        "Debe enviar una imagen en el campo image. Elige un archivo JPG, PNG o WEBP e intenta de nuevo.",
        400
      );
    }

    if (!req.file.buffer || !req.file.buffer.length) {
      return fail(
        res,
        "El archivo de imagen está vacío o no se pudo leer. Intenta de nuevo con otro archivo.",
        400
      );
    }

    if (isCloudinaryEnabled()) {
      try {
        const randomId = crypto.randomBytes(16).toString("hex");
        const result = await uploadImageBuffer(req.file.buffer, randomId);
        const publicId = result.public_id;
        const url = deliveryUrl(publicId, 1600);
        const thumbUrl = deliveryUrl(publicId, 400);

        return success(
          res,
          { url, thumbUrl, publicId },
          "Imagen subida correctamente",
          201
        );
      } catch (cloudError) {
        console.error("[uploads] Cloudinary:", cloudError.message || cloudError);
        return fail(
          res,
          "No se pudo subir la imagen al almacenamiento en la nube. Verifica el archivo (JPG, PNG o WEBP) e intenta de nuevo.",
          400
        );
      }
    }

    // Fallback local (dev sin credenciales Cloudinary)
    const extension = path.extname(req.file.originalname || "").toLowerCase() || ".jpg";
    const randomName = `${crypto.randomBytes(16).toString("hex")}${extension}`;
    const thumbFilename = `${path.parse(randomName).name}-thumb${extension}`;
    const originalPath = path.join(UPLOAD_DIR, randomName);
    const thumbPath = path.join(UPLOAD_DIR, thumbFilename);

    try {
      ensureUploadDir();
      await fs.promises.writeFile(originalPath, req.file.buffer);
      // Sin sharp: misma imagen como thumb (listados siguen funcionando vía -thumb).
      await fs.promises.writeFile(thumbPath, req.file.buffer);
    } catch (writeError) {
      console.error("[uploads] Error al guardar imagen local:", writeError.message);
      removeUploadedFile(originalPath);
      removeUploadedFile(thumbPath);
      return fail(
        res,
        "No se pudo guardar la imagen en el servidor. Intenta de nuevo en unos minutos.",
        500
      );
    }

    const url = `/uploads/images/${randomName}`;
    const thumbUrl = `/uploads/images/${thumbFilename}`;

    return success(
      res,
      { url, thumbUrl, publicId: null },
      "Imagen subida correctamente",
      201
    );
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE body: { url }. Mejor esfuerzo: si falla el destroy remoto, se loguea
 * y se responde éxito para no bloquear al admin.
 */
async function deleteImage(req, res, next) {
  try {
    const url = String(req.body?.url || "").trim();

    if (!url) {
      return fail(
        res,
        "Indica la URL de la imagen a eliminar (campo url) e intenta de nuevo.",
        400
      );
    }

    try {
      const publicId = extractCloudinaryPublicId(url);

      if (publicId && isCloudinaryEnabled()) {
        await destroyImage(publicId);
      } else if (isLocalUploadsUrl(url)) {
        const filename = path.basename(url.split("?")[0]);
        if (filename && !filename.includes("..")) {
          const filePath = path.join(UPLOAD_DIR, filename);
          removeUploadedFile(filePath);
          const parsed = path.parse(filename);
          const thumbPath = path.join(
            UPLOAD_DIR,
            `${parsed.name}-thumb${parsed.ext}`
          );
          // Si ya es -thumb, no duplicar; si es original, quitar thumb.
          if (!parsed.name.endsWith("-thumb")) {
            removeUploadedFile(thumbPath);
          }
        }
      }
    } catch (destroyError) {
      console.error(
        "[uploads] No se pudo borrar imagen remota/local (se continúa):",
        destroyError.message || destroyError
      );
    }

    return success(res, null, "Imagen eliminada correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  uploadImage,
  deleteImage,
};
