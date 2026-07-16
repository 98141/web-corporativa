/** Slug legible alineado con el backend (minúsculas, sin tildes, guiones). */
export function slugify(text) {
  const value = String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return value || "item";
}
