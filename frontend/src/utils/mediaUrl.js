/**
 * Resuelve rutas relativas de medios (`/uploads/images/...`)
 * contra el origen del backend (sin el sufijo `/api`).
 */
export function resolveMediaUrl(path) {
  if (!path) {
    return "";
  }

  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) {
    return path;
  }

  const apiBase = String(import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
  const origin = apiBase.replace(/\/api$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;

  return `${origin}${normalized}`;
}

/** Inserta el sufijo `-thumb` antes de la extensión. */
export function toThumbPath(path) {
  if (!path || typeof path !== "string") {
    return path;
  }

  return path.replace(/(\.[a-zA-Z0-9]+)$/, "-thumb$1");
}
