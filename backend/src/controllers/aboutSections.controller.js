const AboutSection = require("../models/AboutSection");
const { success, fail } = require("../utils/apiResponse");
const { sanitizeString, parseBoolean } = require("../utils/sanitize");
const { sanitizeHtml } = require("../utils/sanitizeHtml");
const { moveByDirection } = require("../utils/reorder");

const NOT_FOUND =
  "La sección solicitada no existe. Actualiza la página o selecciona otra sección.";

function sectionFilter(extra = {}) {
  return { deleted: { $ne: true }, ...extra };
}

async function listActiveSections(_req, res, next) {
  try {
    const sections = await AboutSection.find(sectionFilter({ active: true })).sort({
      order: 1,
      createdAt: 1,
    });
    return success(res, sections, "Secciones de Nosotros obtenidas correctamente");
  } catch (error) {
    return next(error);
  }
}

async function listAllSections(_req, res, next) {
  try {
    const sections = await AboutSection.find(sectionFilter()).sort({
      order: 1,
      createdAt: 1,
    });
    return success(res, sections, "Secciones de Nosotros obtenidas correctamente");
  } catch (error) {
    return next(error);
  }
}

async function createSection(req, res, next) {
  try {
    const image = sanitizeString(req.body.image || "");
    const lastSection = await AboutSection.findOne(sectionFilter())
      .sort({ order: -1 })
      .select("order");
    const requestedStyle = req.body.style || (image ? "imagen" : "texto");

    const section = await AboutSection.create({
      title: sanitizeString(req.body.title, { maxLength: 160 }),
      subtitle: sanitizeString(req.body.subtitle || "", { maxLength: 200 }),
      content: sanitizeHtml(req.body.content || ""),
      image,
      style: image ? "imagen" : requestedStyle,
      order:
        req.body.order !== undefined
          ? Number(req.body.order)
          : (lastSection?.order ?? -1) + 1,
      active:
        req.body.active !== undefined
          ? parseBoolean(req.body.active) === true
          : true,
    });

    return success(res, section, "Sección creada correctamente", 201);
  } catch (error) {
    return next(error);
  }
}

async function updateSection(req, res, next) {
  try {
    const section = await AboutSection.findOne(
      sectionFilter({ _id: req.params.id })
    );
    if (!section) return fail(res, NOT_FOUND, 404);

    if (req.body.title !== undefined) {
      section.title = sanitizeString(req.body.title, { maxLength: 160 });
    }
    if (req.body.subtitle !== undefined) {
      section.subtitle = sanitizeString(req.body.subtitle || "", {
        maxLength: 200,
      });
    }
    if (req.body.content !== undefined) {
      section.content = sanitizeHtml(req.body.content || "");
    }
    if (req.body.image !== undefined) {
      section.image = sanitizeString(req.body.image || "");
    }
    if (req.body.style !== undefined) {
      section.style = req.body.style;
    }
    if (req.body.order !== undefined) {
      section.order = Number(req.body.order);
    }
    if (req.body.active !== undefined) {
      section.active = parseBoolean(req.body.active) === true;
    }

    await section.save();
    return success(res, section, "Sección actualizada correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateSectionOrder(req, res, next) {
  try {
    const section = await moveByDirection(
      AboutSection,
      req.params.id,
      req.body.direction,
      sectionFilter()
    );
    if (!section) return fail(res, NOT_FOUND, 404);
    return success(res, section, "Orden actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateSectionActive(req, res, next) {
  try {
    const section = await AboutSection.findOne(
      sectionFilter({ _id: req.params.id })
    );
    if (!section) return fail(res, NOT_FOUND, 404);

    section.active = parseBoolean(req.body.active) === true;
    await section.save();
    return success(res, section, "Estado actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function deleteSection(req, res, next) {
  try {
    const section = await AboutSection.findOne(
      sectionFilter({ _id: req.params.id })
    );
    if (!section) return fail(res, NOT_FOUND, 404);

    section.deleted = true;
    section.active = false;
    await section.save();
    return success(res, null, "Sección eliminada correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listActiveSections,
  listAllSections,
  createSection,
  updateSection,
  updateSectionOrder,
  updateSectionActive,
  deleteSection,
};
