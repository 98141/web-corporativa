const FIELD_LABELS = {
  email: "correo electrónico",
  slug: "slug",
  name: "nombre",
  password: "contraseña",
  passwordHash: "contraseña",
  category: "categoría",
  role: "rol",
  phone: "teléfono",
  company: "empresa",
  description: "descripción",
  shortDesc: "descripción corta",
};

function labelForField(field) {
  if (!field) {
    return "campo";
  }

  const leaf = String(field).split(".").pop();
  return FIELD_LABELS[leaf] || FIELD_LABELS[field] || leaf;
}

/**
 * Traduce errores de Multer a mensajes accionables (D-017).
 * @param {Error} error
 * @param {{ kind?: 'image'|'attachment', maxFileSizeMb?: number, maxFiles?: number }} [context]
 */
function mapMulterError(error, context = {}) {
  const kind = context.kind || error.uploadKind || "image";
  const maxMb =
    context.maxFileSizeMb ||
    error.maxFileSizeMb ||
    (kind === "attachment" ? 5 : 3);
  const maxFiles = context.maxFiles || error.maxFiles || (kind === "attachment" ? 3 : 1);

  if (error.code === "LIMIT_FILE_SIZE") {
    return {
      statusCode: 400,
      message:
        kind === "attachment"
          ? `El archivo supera el tamaño máximo permitido (${maxMb}MB). Reduce su peso e intenta de nuevo.`
          : `La imagen supera el tamaño máximo permitido (${maxMb}MB). Reduce su peso e intenta de nuevo.`,
    };
  }

  if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
    return {
      statusCode: 400,
      message: `Máximo ${maxFiles} archivo${maxFiles === 1 ? "" : "s"} por envío. Quita algunos e intenta de nuevo.`,
    };
  }

  if (error.statusCode === 400 && error.message) {
    return {
      statusCode: 400,
      message: error.message,
    };
  }

  return {
    statusCode: error.statusCode || 400,
    message:
      error.message ||
      (kind === "attachment"
        ? "No se pudo procesar el archivo. Usa PDF, JPG, PNG o WEBP e intenta de nuevo."
        : "No se pudo procesar la imagen. Usa JPG, PNG o WEBP e intenta de nuevo."),
  };
}

function mapDuplicateKeyError(error) {
  const field = Object.keys(error.keyPattern || {})[0] || "campo";
  const label = labelForField(field);
  const message = `Ya existe un registro con este ${label}. Usa otro valor e intenta de nuevo.`;

  return {
    statusCode: 400,
    message,
    data: {
      fields: {
        [field]: message,
      },
    },
  };
}

function mapValidationError(error) {
  const fields = {};
  const messages = [];

  Object.keys(error.errors || {}).forEach((key) => {
    const item = error.errors[key];
    const msg = item.message || `El campo ${labelForField(key)} no es válido`;
    fields[key] = msg;
    messages.push(msg);
  });

  return {
    statusCode: 400,
    message: messages.join(". ") || "Hay datos inválidos. Corrige los campos marcados.",
    data: { fields },
  };
}

module.exports = {
  FIELD_LABELS,
  labelForField,
  mapMulterError,
  mapDuplicateKeyError,
  mapValidationError,
};
