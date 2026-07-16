/**
 * Resuelve rutas relativas de medios (`/uploads/images/...`)
 * contra el origen del backend (sin el sufijo `/api`).
 * URLs absolutas (https://, data:) se devuelven tal cual — Cloudinary incluido.
 */
export function resolveMediaUrl(path) {
  if (!path) {
    return "";
  }

  if (
    /^https?:\/\//i.test(path) ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }

  const apiBase = String(import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
  const origin = apiBase.replace(/\/api$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;

  return `${origin}${normalized}`;
}

/**
 * Vista miniatura:
 * - Cloudinary: sustituye w_1600 → w_400 en la URL de entrega.
 * - Local: inserta el sufijo `-thumb` antes de la extensión.
 */
export function toThumbPath(path) {
  if (!path || typeof path !== "string") {
    return path;
  }

  if (/res\.cloudinary\.com/i.test(path) || /\/image\/upload\//i.test(path)) {
    if (/w_1600/.test(path)) {
      return path.replace(/w_1600/g, "w_400");
    }
    // URL sin ancho explícito: insertar/ajustar transformación si es posible
    if (/\/upload\//.test(path) && !/w_\d+/.test(path)) {
      return path.replace(
        /\/upload\//,
        "/upload/f_auto,q_auto,w_400,c_limit/"
      );
    }
    return path;
  }

  return path.replace(/(\.[a-zA-Z0-9]+)$/, "-thumb$1");
}
