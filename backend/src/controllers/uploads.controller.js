const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const sharp = require("sharp");
const { success, fail } = require("../utils/apiResponse");
const {
  UPLOAD_DIR,
  ensureUploadDir,
  removeUploadedFile,
} = require("../middlewares/imageUpload");

async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return fail(res, "Debe enviar una imagen en el campo image", 400);
    }

    const extension = path.extname(req.file.originalname || "").toLowerCase();
    const randomName = `${crypto.randomBytes(16).toString("hex")}${extension}`;
    const thumbFilename = `${path.parse(randomName).name}-thumb${extension}`;
    const originalPath = path.join(UPLOAD_DIR, randomName);
    const thumbPath = path.join(UPLOAD_DIR, thumbFilename);

    try {
      // failOn: "none" — muchas fotos reales (celulares, WhatsApp, cámaras)
      // traen imperfecciones menores (ej. sin el marcador EOI del JPEG) que
      // cualquier visor abre sin problema; por defecto sharp las rechaza.
      // Se procesa req.file.buffer (memoria) en vez de reabrir un archivo
      // recién escrito en disco, que en Windows puede fallar por bloqueos
      // transitorios de antivirus/sincronización de nube.
      const resizedBuffer = await sharp(req.file.buffer, { failOn: "none" })
        .rotate()
        .resize({
          width: 1600,
          withoutEnlargement: true,
        })
        .toBuffer();

      ensureUploadDir();
      await fs.promises.writeFile(originalPath, resizedBuffer);

      await sharp(resizedBuffer, { failOn: "none" })
        .resize({
          width: 400,
          withoutEnlargement: true,
        })
        .toFile(thumbPath);
    } catch (processingError) {
      console.error("[uploads] Error al procesar imagen con sharp:", processingError.message);
      removeUploadedFile(originalPath);
      removeUploadedFile(thumbPath);
      return fail(res, "No se pudo procesar la imagen. Verifica que el archivo no esté dañado y sea un JPG, PNG o WEBP válido.", 400);
    }

    const url = `/uploads/images/${randomName}`;
    const thumbUrl = `/uploads/images/${thumbFilename}`;

    return success(
      res,
      { url, thumbUrl },
      "Imagen subida correctamente",
      201
    );
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  uploadImage,
};
