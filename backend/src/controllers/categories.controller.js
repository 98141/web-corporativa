const Category = require("../models/Category");
const { success, fail } = require("../utils/apiResponse");
const { sanitizeString } = require("../utils/sanitize");
const { moveByDirection } = require("../utils/reorder");
const { ensureUniqueSlug, claimExplicitSlug } = require("../utils/slugify");

function pickSeo(seo) {
  if (!seo || typeof seo !== "object") {
    return undefined;
  }

  return {
    title: sanitizeString(seo.title || ""),
    description: sanitizeString(seo.description || ""),
  };
}

async function listActiveCategories(req, res, next) {
  try {
    const categories = await Category.find({ active: true })
      .select("name slug description image order")
      .sort({ order: 1, name: 1 });

    return success(res, categories, "Categorías obtenidas correctamente");
  } catch (error) {
    return next(error);
  }
}

async function listAllCategories(req, res, next) {
  try {
    const categories = await Category.find()
      .sort({ order: 1, name: 1 });

    return success(res, categories, "Categorías obtenidas correctamente");
  } catch (error) {
    return next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    const name = sanitizeString(req.body.name);
    let slug;

    if (req.body.slug) {
      slug = await claimExplicitSlug(Category, req.body.slug, null, "categoría");
    } else {
      slug = await ensureUniqueSlug(Category, name);
    }

    const category = await Category.create({
      name,
      slug,
      description: sanitizeString(req.body.description || ""),
      image: sanitizeString(req.body.image || ""),
      order: Number.isInteger(req.body.order) ? req.body.order : 0,
      active: req.body.active !== undefined ? Boolean(req.body.active) : true,
      seo: pickSeo(req.body.seo),
    });

    return success(res, category, "Categoría creada correctamente", 201);
  } catch (error) {
    if (error.statusCode === 400) {
      return fail(res, error.message, 400, error.data || null);
    }
    if (error.code === 11000) {
      return fail(
        res,
        "Ya existe una categoría con ese slug. Usa otro valor e intenta de nuevo.",
        400,
        {
          fields: {
            slug: "Ya existe una categoría con ese slug. Usa otro valor e intenta de nuevo.",
          },
        }
      );
    }
    return next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return fail(res, "Categoría no encontrada", 404);
    }

    if (req.body.name !== undefined) {
      category.name = sanitizeString(req.body.name);
    }

    if (req.body.slug !== undefined && req.body.slug !== "") {
      category.slug = await claimExplicitSlug(
        Category,
        req.body.slug,
        category._id,
        "categoría"
      );
    }

    if (req.body.description !== undefined) {
      category.description = sanitizeString(req.body.description || "");
    }

    if (req.body.image !== undefined) {
      category.image = sanitizeString(req.body.image || "");
    }

    if (req.body.order !== undefined) {
      category.order = Number(req.body.order);
    }

    if (req.body.active !== undefined) {
      category.active = Boolean(req.body.active);
    }

    if (req.body.seo !== undefined) {
      category.seo = pickSeo(req.body.seo);
    }

    await category.save();
    return success(res, category, "Categoría actualizada correctamente");
  } catch (error) {
    if (error.statusCode === 400) {
      return fail(res, error.message, 400, error.data || null);
    }
    if (error.code === 11000) {
      return fail(
        res,
        "Ya existe una categoría con ese slug. Usa otro valor e intenta de nuevo.",
        400,
        {
          fields: {
            slug: "Ya existe una categoría con ese slug. Usa otro valor e intenta de nuevo.",
          },
        }
      );
    }
    return next(error);
  }
}

async function updateCategoryOrder(req, res, next) {
  try {
    const category = await moveByDirection(
      Category,
      req.params.id,
      req.body.direction
    );

    if (!category) {
      return fail(res, "Categoría no encontrada", 404);
    }

    return success(res, category, "Orden actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateCategoryActive(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return fail(res, "Categoría no encontrada", 404);
    }

    category.active = Boolean(req.body.active);
    await category.save();

    return success(res, category, "Estado de categoría actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listActiveCategories,
  listAllCategories,
  createCategory,
  updateCategory,
  updateCategoryOrder,
  updateCategoryActive,
};
