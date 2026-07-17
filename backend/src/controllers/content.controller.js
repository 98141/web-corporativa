const SiteContent = require("../models/SiteContent");
const {
  isAllowedContentKey,
  getContentKeyMeta,
} = require("../config/contentKeys");
const { success, fail } = require("../utils/apiResponse");
const { sanitizeString } = require("../utils/sanitize");
const { sanitizeHtml } = require("../utils/sanitizeHtml");

async function listContent(req, res, next) {
  try {
    const prefix = String(req.query.prefix || "").trim();
    const filter = prefix ? { key: new RegExp(`^${escapeRegex(prefix)}`) } : {};

    const items = await SiteContent.find(filter).sort({ key: 1 });
    const data = {};

    items.forEach((item) => {
      data[item.key] = {
        value: item.value || "",
        image: item.image || "",
        type: item.type,
      };
    });

    return success(res, data, "Contenido obtenido correctamente");
  } catch (error) {
    return next(error);
  }
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function upsertContent(req, res, next) {
  try {
    const key = String(req.params.key || "").trim();

    if (!isAllowedContentKey(key)) {
      return fail(
        res,
        `La clave de contenido '${key}' no existe. Usa una clave de la lista blanca (contentKeys).`,
        400,
        { fields: { key: `La clave '${key}' no está permitida.` } }
      );
    }

    const meta = getContentKeyMeta(key);
    const type = meta.type || "text";

    if (req.body.type && req.body.type !== type) {
      return fail(
        res,
        `La clave '${key}' requiere contenido de tipo ${type}. Corrige el tipo e intenta de nuevo.`,
        400,
        { fields: { type: `Esta clave solo admite el tipo ${type}.` } }
      );
    }

    if (!SiteContent.CONTENT_TYPES.includes(type)) {
      return fail(
        res,
        "El tipo debe ser text, richtext, image o link. Corrige el tipo e intenta de nuevo.",
        400,
        { fields: { type: "Tipo de contenido no válido." } }
      );
    }

    const update = {
      type,
      value:
        req.body.value !== undefined
          ? type === "richtext"
            ? sanitizeHtml(sanitizeString(String(req.body.value ?? "")))
            : sanitizeString(String(req.body.value ?? ""))
          : undefined,
      image:
        req.body.image !== undefined
          ? sanitizeString(String(req.body.image ?? ""))
          : undefined,
    };

    Object.keys(update).forEach((field) => {
      if (update[field] === undefined) {
        delete update[field];
      }
    });

    const item = await SiteContent.findOneAndUpdate(
      { key },
      { $set: update, $setOnInsert: { key } },
      { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true }
    );

    return success(res, item, "Contenido guardado correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listContent,
  upsertContent,
};
