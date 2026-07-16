/**
 * Genera un slug base desde un nombre: minúsculas, sin tildes, guiones.
 */
function slugify(text) {
  const value = String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return value || "item";
}

/**
 * Devuelve un slug único en la colección del Model.
 * Si `base` (o el derivado de `name`) ya existe, sufija -2, -3, ...
 * @param {import('mongoose').Model} Model
 * @param {string} nameOrSlug
 * @param {import('mongoose').Types.ObjectId|string|null} [excludeId]
 */
async function ensureUniqueSlug(Model, nameOrSlug, excludeId = null) {
  const base = slugify(nameOrSlug);
  let candidate = base;
  let counter = 2;

  while (true) {
    const query = { slug: candidate };

    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const exists = await Model.exists(query);

    if (!exists) {
      return candidate;
    }

    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

module.exports = {
  slugify,
  ensureUniqueSlug,
};
