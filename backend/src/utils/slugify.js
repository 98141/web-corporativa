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

/**
 * Exige un slug exacto (p. ej. el admin lo escribió a mano).
 * Si ya existe → Error 400 con data.fields.slug (D-017).
 */
async function claimExplicitSlug(
  Model,
  nameOrSlug,
  excludeId = null,
  entityLabel = "registro"
) {
  const candidate = slugify(nameOrSlug);
  const query = { slug: candidate };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const exists = await Model.exists(query);

  if (exists) {
    const message = `Ya existe un ${entityLabel} con ese slug. Usa otro valor e intenta de nuevo.`;
    const error = new Error(message);
    error.statusCode = 400;
    error.data = { fields: { slug: message } };
    throw error;
  }

  return candidate;
}

module.exports = {
  slugify,
  ensureUniqueSlug,
  claimExplicitSlug,
};
