function assertJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    console.error(
      "Configuración inválida: JWT_SECRET debe estar definida y tener al menos 32 caracteres."
    );
    process.exit(1);
  }
}

/**
 * Cloudinary obligatorio en producción; en desarrollo es opcional
 * (fallback a disco local en uploads/images).
 */
function assertCloudinaryEnv() {
  const name = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  const hasAll = Boolean(name && key && secret);
  const isProd = process.env.NODE_ENV === "production";

  if (isProd && !hasAll) {
    console.error(
      "Configuración inválida: en producción debe definir CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET."
    );
    process.exit(1);
  }

  if (!isProd && !hasAll) {
    console.warn(
      "[env] Cloudinary no configurado — las imágenes públicas usarán almacenamiento local (dev)."
    );
  }
}

function assertEnv() {
  assertJwtSecret();
  assertCloudinaryEnv();
}

module.exports = {
  assertJwtSecret,
  assertCloudinaryEnv,
  assertEnv,
};
