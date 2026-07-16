const Service = require("../models/Service");
const { success, fail } = require("../utils/apiResponse");
const { sanitizeString, parseBoolean } = require("../utils/sanitize");
const { moveByDirection } = require("../utils/reorder");
const { ensureUniqueSlug, claimExplicitSlug } = require("../utils/slugify");
const { cleanStringArray } = require("../validators/catalog.validators");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function pickSeo(seo) {
  if (!seo || typeof seo !== "object") {
    return undefined;
  }

  return {
    title: sanitizeString(seo.title || ""),
    description: sanitizeString(seo.description || ""),
  };
}

function mapPublicService(service) {
  const plain = service.toObject ? service.toObject() : service;

  return {
    _id: plain._id,
    name: plain.name,
    slug: plain.slug,
    description: plain.description || "",
    image: Array.isArray(plain.images) && plain.images.length > 0
      ? plain.images[0]
      : null,
    images: plain.images || [],
    benefits: plain.benefits || [],
    order: plain.order,
  };
}

async function applyServiceBody(service, body, { isCreate = false } = {}) {
  if (body.name !== undefined || isCreate) {
    service.name = sanitizeString(body.name);
  }

  if (body.slug !== undefined && body.slug !== "") {
    service.slug = await claimExplicitSlug(
      Service,
      body.slug,
      service._id,
      "servicio"
    );
  } else if (isCreate && !service.slug) {
    service.slug = await ensureUniqueSlug(Service, service.name);
  }

  if (body.description !== undefined) {
    service.description = sanitizeString(body.description || "");
  }

  if (body.benefits !== undefined) {
    service.benefits = cleanStringArray(body.benefits) || [];
  }

  if (body.images !== undefined) {
    service.images = cleanStringArray(body.images) || [];
  }

  if (body.order !== undefined) {
    service.order = Number(body.order);
  }

  if (body.published !== undefined) {
    service.published = Boolean(body.published);
  }

  if (body.seo !== undefined) {
    service.seo = pickSeo(body.seo);
  }
}

async function listPublishedServices(req, res, next) {
  try {
    const filter = {
      published: true,
      deleted: { $ne: true },
    };

    const search = String(req.query.search || "").trim();
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }

    const services = await Service.find(filter)
      .select("name slug description images benefits order")
      .sort({ order: 1, name: 1 });

    return success(
      res,
      services.map(mapPublicService),
      "Servicios obtenidos correctamente"
    );
  } catch (error) {
    return next(error);
  }
}

async function getServiceBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();

    const service = await Service.findOne({
      slug,
      published: true,
      deleted: { $ne: true },
    });

    if (!service) {
      return fail(res, "Servicio no encontrado", 404);
    }

    return success(res, service, "Servicio obtenido correctamente");
  } catch (error) {
    return next(error);
  }
}

async function listAllServices(req, res, next) {
  try {
    const filter = { deleted: { $ne: true } };

    if (req.query.published !== undefined) {
      filter.published = parseBoolean(req.query.published) === true;
    }

    const search = String(req.query.search || "").trim();
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }

    const services = await Service.find(filter).sort({ order: 1, name: 1 });

    return success(res, services, "Servicios obtenidos correctamente");
  } catch (error) {
    return next(error);
  }
}

async function createService(req, res, next) {
  try {
    const service = new Service();
    await applyServiceBody(service, req.body, { isCreate: true });
    await service.save();

    return success(res, service, "Servicio creado correctamente", 201);
  } catch (error) {
    if (error.statusCode === 400) {
      return fail(res, error.message, 400, error.data || null);
    }
    if (error.code === 11000) {
      return fail(
        res,
        "Ya existe un servicio con ese slug. Usa otro valor e intenta de nuevo.",
        400,
        {
          fields: {
            slug: "Ya existe un servicio con ese slug. Usa otro valor e intenta de nuevo.",
          },
        }
      );
    }
    return next(error);
  }
}

async function updateService(req, res, next) {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      deleted: { $ne: true },
    });

    if (!service) {
      return fail(res, "Servicio no encontrado", 404);
    }

    await applyServiceBody(service, req.body);
    await service.save();

    return success(res, service, "Servicio actualizado correctamente");
  } catch (error) {
    if (error.statusCode === 400) {
      return fail(res, error.message, 400, error.data || null);
    }
    if (error.code === 11000) {
      return fail(
        res,
        "Ya existe un servicio con ese slug. Usa otro valor e intenta de nuevo.",
        400,
        {
          fields: {
            slug: "Ya existe un servicio con ese slug. Usa otro valor e intenta de nuevo.",
          },
        }
      );
    }
    return next(error);
  }
}

async function updateServicePublish(req, res, next) {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      deleted: { $ne: true },
    });

    if (!service) {
      return fail(res, "Servicio no encontrado", 404);
    }

    service.published = Boolean(req.body.published);
    await service.save();

    return success(res, service, "Publicación actualizada correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateServiceOrder(req, res, next) {
  try {
    const service = await moveByDirection(
      Service,
      req.params.id,
      req.body.direction,
      { deleted: { $ne: true } }
    );

    if (!service) {
      return fail(res, "Servicio no encontrado", 404);
    }

    return success(res, service, "Orden actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function deleteService(req, res, next) {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      deleted: { $ne: true },
    });

    if (!service) {
      return fail(res, "Servicio no encontrado", 404);
    }

    service.published = false;
    service.deleted = true;
    await service.save();

    return success(res, service, "Servicio eliminado correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listPublishedServices,
  getServiceBySlug,
  listAllServices,
  createService,
  updateService,
  updateServicePublish,
  updateServiceOrder,
  deleteService,
};
