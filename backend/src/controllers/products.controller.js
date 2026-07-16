const Category = require("../models/Category");
const Product = require("../models/Product");
const { success, fail } = require("../utils/apiResponse");

async function listPublishedProducts(req, res, next) {
  try {
    const filter = { published: true };
    const categorySlug = String(req.query.category || "").trim().toLowerCase();

    if (categorySlug) {
      const category = await Category.findOne({
        slug: categorySlug,
        active: true,
      });

      if (!category) {
        return fail(res, "La categoría indicada no existe", 404);
      }

      filter.category = category._id;
    }

    const products = await Product.find(filter)
      .select("name slug")
      .sort({ name: 1 });

    return success(res, products, "Productos obtenidos correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listPublishedProducts,
};
