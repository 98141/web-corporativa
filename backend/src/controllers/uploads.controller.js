const path = require("path");
const fs = require("fs");
const sharp = require("sharp");
const { success, fail } = require("../utils/apiResponse");
const {
  UPLOAD_DIR,
  removeUploadedFile,
} = require("../middlewares/imageUpload");

async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return fail(res, "Debe enviar una imagen en el campo image", 400);
    }

    const originalPath = req.file.path;
    const parsed = path.parse(req.file.filename);
    const thumbFilename = `${parsed.name}-thumb${parsed.ext}`;
    const thumbPath = path.join(UPLOAD_DIR, thumbFilename);

    try {
      const resizedBuffer = await sharp(originalPath)
        .rotate()
        .resize({
          width: 1600,
          withoutEnlargement: true,
        })
        .toBuffer();

      await fs.promises.writeFile(originalPath, resizedBuffer);

      await sharp(resizedBuffer)
        .resize({
          width: 400,
          withoutEnlargement: true,
        })
        .toFile(thumbPath);
    } catch (processingError) {
      removeUploadedFile(originalPath);
      removeUploadedFile(thumbPath);
      return fail(res, "No se pudo procesar la imagen", 400);
    }

    const url = `/uploads/images/${req.file.filename}`;
    const thumbUrl = `/uploads/images/${thumbFilename}`;

    return success(
      res,
      { url, thumbUrl },
      "Imagen subida correctamente",
      201
    );
  } catch (error) {
    if (req.file?.path) {
      removeUploadedFile(req.file.path);
    }
    return next(error);
  }
}

module.exports = {
  uploadImage,
};
