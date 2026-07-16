/**
 * Defaults SEO / Open Graph.
 *
 * PENDIENTE DE ASSET: colocar `frontend/src/assets/og-default.jpg`
 * (recomendado 1200×630) y cambiar la importación abajo por ese archivo.
 * Mientras tanto se usa el logo de marca como fallback.
 */
import logoNaisad from "../../assets/logo_naisad.png";

export const SITE_NAME = "Industrias Naisad";
export const DEFAULT_TITLE = "Inicio | Industrias Naisad";
export const DEFAULT_DESCRIPTION =
  "Fabricamos productos de aseo del hogar, cuidado de la ropa y cuidado personal para marcas privadas.";

/** Fallback OG hasta disponer de og-default.jpg */
export const OG_DEFAULT_IMAGE = logoNaisad;

export function getClientOrigin() {
  if (typeof window === "undefined") {
    return String(import.meta.env.VITE_CLIENT_URL || "").replace(/\/$/, "");
  }
  return String(
    import.meta.env.VITE_CLIENT_URL || window.location.origin || ""
  ).replace(/\/$/, "");
}

export function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl) {
    return "";
  }
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith("data:")) {
    return pathOrUrl;
  }
  const origin = getClientOrigin();
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${normalized}`;
}

export function truncateMeta(text, max = 160) {
  const clean = String(text || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) {
    return "";
  }
  if (clean.length <= max) {
    return clean;
  }
  return `${clean.slice(0, max - 1).trim()}…`;
}
