const Testimonial = require("../models/Testimonial");
const { success, fail } = require("../utils/apiResponse");
const { sanitizeString } = require("../utils/sanitize");
const { moveByDirection } = require("../utils/reorder");

async function listPublishedTestimonials(req, res, next) {
  try {
    const limit = req.query.limit
      ? Number.parseInt(req.query.limit, 10)
      : null;
    const query = Testimonial.find({ published: true }).sort({
      order: 1,
      createdAt: 1,
    });
    if (limit) {
      query.limit(limit);
    }

    const [items, total] = await Promise.all([
      query,
      Testimonial.countDocuments({ published: true }),
    ]);
    return success(
      res,
      { items, total },
      "Testimonios obtenidos correctamente"
    );
  } catch (error) {
    return next(error);
  }
}

async function listAllTestimonials(req, res, next) {
  try {
    const items = await Testimonial.find().sort({ order: 1, createdAt: 1 });
    return success(res, items, "Testimonios obtenidos correctamente");
  } catch (error) {
    return next(error);
  }
}

async function createTestimonial(req, res, next) {
  try {
    const item = await Testimonial.create({
      name: sanitizeString(req.body.name),
      company: sanitizeString(req.body.company || ""),
      text: sanitizeString(req.body.text),
      logo: sanitizeString(req.body.logo || ""),
      order: Number.isInteger(req.body.order) ? req.body.order : 0,
      published:
        req.body.published !== undefined ? Boolean(req.body.published) : false,
    });
    return success(res, item, "Testimonio creado correctamente", 201);
  } catch (error) {
    return next(error);
  }
}

async function updateTestimonial(req, res, next) {
  try {
    const item = await Testimonial.findById(req.params.id);
    if (!item) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }

    if (req.body.name !== undefined) {
      item.name = sanitizeString(req.body.name);
    }
    if (req.body.company !== undefined) {
      item.company = sanitizeString(req.body.company || "");
    }
    if (req.body.text !== undefined) {
      item.text = sanitizeString(req.body.text);
    }
    if (req.body.logo !== undefined) {
      item.logo = sanitizeString(req.body.logo || "");
    }
    if (req.body.order !== undefined) {
      item.order = Number(req.body.order);
    }
    if (req.body.published !== undefined) {
      item.published = Boolean(req.body.published);
    }

    await item.save();
    return success(res, item, "Testimonio actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateTestimonialPublish(req, res, next) {
  try {
    const item = await Testimonial.findById(req.params.id);
    if (!item) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }
    item.published = Boolean(req.body.published);
    await item.save();
    return success(res, item, "Publicación actualizada correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateTestimonialOrder(req, res, next) {
  try {
    const item = await moveByDirection(
      Testimonial,
      req.params.id,
      req.body.direction
    );
    if (!item) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }
    return success(res, item, "Orden actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function deleteTestimonial(req, res, next) {
  try {
    const item = await Testimonial.findById(req.params.id);
    if (!item) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }
    item.published = false;
    await item.save();
    return success(res, item, "Testimonio despublicado correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listPublishedTestimonials,
  listAllTestimonials,
  createTestimonial,
  updateTestimonial,
  updateTestimonialPublish,
  updateTestimonialOrder,
  deleteTestimonial,
};
