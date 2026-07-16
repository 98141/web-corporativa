const { v2: cloudinary } = require("cloudinary");

let configured = false;
let warnedMissing = false;

function hasCloudinaryEnv() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Configura el SDK si hay credenciales. En producción las tres env son
 * obligatorias (validateEnv). En desarrollo, sin credenciales → fallback local.
 * @returns {boolean} true si Cloudinary está listo para usarse
 */
function configureCloudinary() {
  if (configured) {
    return true;
  }

  if (!hasCloudinaryEnv()) {
    if (!warnedMissing) {
      const isProd = process.env.NODE_ENV === "production";
      if (isProd) {
        // validateEnv ya habrá abortado; este aviso es por si se llama aislado.
        console.error(
          "[cloudinary] Faltan CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET (obligatorias en producción)."
        );
      } else {
        console.warn(
          "[cloudinary] Credenciales no configuradas. Las imágenes públicas usarán almacenamiento local (uploads/images). Configure CLOUDINARY_* en .env para usar Cloudinary."
        );
      }
      warnedMissing = true;
    }
    return false;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  configured = true;
  return true;
}

function isCloudinaryEnabled() {
  return configureCloudinary();
}

/**
 * URL de entrega con transformaciones (f_auto, q_auto, c_limit, width).
 */
function deliveryUrl(publicId, width) {
  configureCloudinary();
  return cloudinary.url(publicId, {
    secure: true,
    resource_type: "image",
    transformation: [
      {
        fetch_format: "auto",
        quality: "auto",
        width,
        crop: "limit",
      },
    ],
  });
}

function avatarDeliveryUrl(publicId) {
  configureCloudinary();
  return cloudinary.url(publicId, {
    secure: true,
    resource_type: "image",
    transformation: [
      {
        fetch_format: "auto",
        quality: "auto",
        width: 200,
        height: 200,
        crop: "fill",
        gravity: "face",
      },
    ],
  });
}

/**
 * Sube un buffer a Cloudinary (carpeta naisad/images).
 * @param {Buffer} buffer
 * @param {string} [publicId] sin carpeta; se prefija naisad/images/
 * @returns {Promise<{ public_id: string, secure_url: string }>}
 */
function uploadImageBuffer(buffer, publicId, options = {}) {
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || "naisad/images",
        public_id: publicId || undefined,
        resource_type: "image",
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        return resolve(result);
      }
    );

    stream.end(buffer);
  });
}

/**
 * Elimina un recurso por public_id. No lanza si Cloudinary no está activo.
 */
async function destroyImage(publicId) {
  if (!publicId || !configureCloudinary()) {
    return null;
  }

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });
}

module.exports = {
  cloudinary,
  hasCloudinaryEnv,
  configureCloudinary,
  isCloudinaryEnabled,
  deliveryUrl,
  avatarDeliveryUrl,
  uploadImageBuffer,
  destroyImage,
};
