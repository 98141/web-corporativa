const Category = require("../models/Category");
const Product = require("../models/Product");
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

function mapPublicProduct(product) {
  const plain = product.toObject ? product.toObject() : product;
  const category = plain.category;

  return {
    _id: plain._id,
    name: plain.name,
    slug: plain.slug,
    shortDesc: plain.shortDesc || "",
    image: Array.isArray(plain.images) && plain.images.length > 0
      ? plain.images[0]
      : null,
    images: plain.images || [],
    tags: plain.tags || [],
    featured: plain.featured,
    order: plain.order,
    category: category
      ? {
          _id: category._id,
          name: category.name,
          slug: category.slug,
        }
      : null,
  };
}

async function applyProductBody(product, body, { isCreate = false } = {}) {
  if (body.name !== undefined || isCreate) {
    product.name = sanitizeString(body.name);
  }

  if (body.category !== undefined || isCreate) {
    const category = await Category.findById(body.category);

    if (!category) {
      const error = new Error("La categoría indicada no existe");
      error.statusCode = 400;
      throw error;
    }

    product.category = category._id;
  }

  if (body.slug !== undefined && body.slug !== "") {
    product.slug = await claimExplicitSlug(
      Product,
      body.slug,
      product._id,
      "producto"
    );
  } else if (isCreate && !product.slug) {
    product.slug = await ensureUniqueSlug(Product, product.name);
  }

  if (body.shortDesc !== undefined) {
    product.shortDesc = sanitizeString(body.shortDesc || "", { maxLength: 200 });
  }

  if (body.fullDesc !== undefined) {
    product.fullDesc = sanitizeString(body.fullDesc || "");
  }

  const arrayFields = [
    "images",
    "benefits",
    "applications",
    "presentations",
    "customizationOptions",
    "tags",
  ];

  arrayFields.forEach((field) => {
    if (body[field] !== undefined) {
      product[field] = cleanStringArray(body[field]) || [];
    }
  });

  if (body.featured !== undefined) {
    product.featured = Boolean(body.featured);
  }

  if (body.published !== undefined) {
    product.published = Boolean(body.published);
  }

  if (body.order !== undefined) {
    product.order = Number(body.order);
  }

  if (body.seo !== undefined) {
    product.seo = pickSeo(body.seo);
  }
}

async function listPublishedProducts(req, res, next) {
  try {
    const activeCategories = await Category.find({ active: true }).select(
      "_id slug name"
    );
    const activeIds = activeCategories.map((item) => item._id);

    const filter = {
      published: true,
      deleted: { $ne: true },
      category: { $in: activeIds },
    };

    const categorySlug = String(req.query.category || "").trim().toLowerCase();

    if (categorySlug) {
      const category = activeCategories.find((item) => item.slug === categorySlug);

      if (!category) {
        return fail(res, "La categoría indicada no existe", 404);
      }

      filter.category = category._id;
    }

    if (parseBoolean(req.query.featured) === true) {
      filter.featured = true;
    }

    const tag = String(req.query.tag || "").trim();
    if (tag) {
      filter.tags = tag;
    }

    const search = String(req.query.search || "").trim();
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: regex }, { shortDesc: regex }, { tags: regex }];
    }

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .select("name slug shortDesc images tags featured order category")
      .sort({ order: 1, name: 1 });

    return success(
      res,
      products.map(mapPublicProduct),
      "Productos obtenidos correctamente"
    );
  } catch (error) {
    return next(error);
  }
}

async function getProductBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();

    const product = await Product.findOne({
      slug,
      published: true,
      deleted: { $ne: true },
    }).populate("category", "name slug description active");

    if (!product || !product.category || product.category.active === false) {
      return fail(res, "Producto no encontrado", 404);
    }

    return success(res, product, "Producto obtenido correctamente");
  } catch (error) {
    return next(error);
  }
}

async function listAllProducts(req, res, next) {
  try {
    const filter = { deleted: { $ne: true } };

    const categorySlug = String(req.query.category || "").trim().toLowerCase();
    if (categorySlug) {
      const category = await Category.findOne({ slug: categorySlug });
      if (!category) {
        return fail(res, "La categoría indicada no existe", 404);
      }
      filter.category = category._id;
    } else if (req.query.categoryId) {
      filter.category = req.query.categoryId;
    }

    if (req.query.published !== undefined) {
      filter.published = parseBoolean(req.query.published) === true;
    }

    if (parseBoolean(req.query.featured) === true) {
      filter.featured = true;
    }

    const search = String(req.query.search || "").trim();
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: regex }, { shortDesc: regex }, { tags: regex }];
    }

    const products = await Product.find(filter)
      .populate("category", "name slug active")
      .sort({ order: 1, name: 1 });

    return success(res, products, "Productos obtenidos correctamente");
  } catch (error) {
    return next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const product = new Product();
    await applyProductBody(product, req.body, { isCreate: true });
    await product.save();
    await product.populate("category", "name slug active");

    return success(res, product, "Producto creado correctamente", 201);
  } catch (error) {
    if (error.statusCode === 400) {
      return fail(res, error.message, 400, error.data || null);
    }
    if (error.code === 11000) {
      return fail(
        res,
        "Ya existe un producto con ese slug. Usa otro valor e intenta de nuevo.",
        400,
        {
          fields: {
            slug: "Ya existe un producto con ese slug. Usa otro valor e intenta de nuevo.",
          },
        }
      );
    }
    return next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      deleted: { $ne: true },
    });

    if (!product) {
      return fail(res, "Producto no encontrado", 404);
    }

    await applyProductBody(product, req.body);
    await product.save();
    await product.populate("category", "name slug active");

    return success(res, product, "Producto actualizado correctamente");
  } catch (error) {
    if (error.statusCode === 400) {
      return fail(res, error.message, 400, error.data || null);
    }
    if (error.code === 11000) {
      return fail(
        res,
        "Ya existe un producto con ese slug. Usa otro valor e intenta de nuevo.",
        400,
        {
          fields: {
            slug: "Ya existe un producto con ese slug. Usa otro valor e intenta de nuevo.",
          },
        }
      );
    }
    return next(error);
  }
}

async function updateProductPublish(req, res, next) {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      deleted: { $ne: true },
    });

    if (!product) {
      return fail(res, "Producto no encontrado", 404);
    }

    product.published = Boolean(req.body.published);
    await product.save();
    await product.populate("category", "name slug active");

    return success(res, product, "Publicación actualizada correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateProductFeature(req, res, next) {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      deleted: { $ne: true },
    });

    if (!product) {
      return fail(res, "Producto no encontrado", 404);
    }

    product.featured = Boolean(req.body.featured);
    await product.save();
    await product.populate("category", "name slug active");

    return success(res, product, "Destacado actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateProductOrder(req, res, next) {
  try {
    const current = await Product.findOne({
      _id: req.params.id,
      deleted: { $ne: true },
    });

    if (!current) {
      return fail(res, "Producto no encontrado", 404);
    }

    const product = await moveByDirection(
      Product,
      req.params.id,
      req.body.direction,
      { category: current.category, deleted: { $ne: true } }
    );

    if (!product) {
      return fail(res, "Producto no encontrado", 404);
    }

    await product.populate("category", "name slug active");
    return success(res, product, "Orden actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      deleted: { $ne: true },
    });

    if (!product) {
      return fail(res, "Producto no encontrado", 404);
    }

    product.published = false;
    product.deleted = true;
    await product.save();

    return success(res, product, "Producto eliminado correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listPublishedProducts,
  getProductBySlug,
  listAllProducts,
  createProduct,
  updateProduct,
  updateProductPublish,
  updateProductFeature,
  updateProductOrder,
  deleteProduct,
};
