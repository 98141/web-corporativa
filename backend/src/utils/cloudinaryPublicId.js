/**
 * Extrae el public_id de una URL de Cloudinary (con o sin transformaciones).
 * Devuelve null si la URL no parece de Cloudinary / no se puede parsear.
 */
function extractCloudinaryPublicId(url) {
  if (!url || typeof url !== "string") {
    return null;
  }

  const trimmed = url.trim().split("?")[0];

  if (
    !/res\.cloudinary\.com/i.test(trimmed) &&
    !/\/image\/upload\//i.test(trimmed)
  ) {
    return null;
  }

  const marker = "/upload/";
  const idx = trimmed.indexOf(marker);
  if (idx === -1) {
    return null;
  }

  const parts = trimmed
    .slice(idx + marker.length)
    .split("/")
    .filter(Boolean);

  // Saltar segmentos de transformación (contienen ",") y versión (v123456).
  while (
    parts.length &&
    (parts[0].includes(",") || /^v\d+$/i.test(parts[0]))
  ) {
    parts.shift();
  }

  if (!parts.length) {
    return null;
  }

  let publicId = parts.join("/");
  // Cloudinary suele servir con extensión; el public_id no la incluye.
  publicId = publicId.replace(/\.[a-zA-Z0-9]+$/, "");

  return publicId || null;
}

function isCloudinaryUrl(url) {
  return Boolean(extractCloudinaryPublicId(url));
}

function isLocalUploadsUrl(url) {
  if (!url || typeof url !== "string") {
    return false;
  }
  return /\/uploads\/images\//i.test(url);
}

module.exports = {
  extractCloudinaryPublicId,
  isCloudinaryUrl,
  isLocalUploadsUrl,
};
