const Category = require("../models/Category");
const { success } = require("../utils/apiResponse");

async function listActiveCategories(req, res, next) {
  try {
    const categories = await Category.find({ active: true })
      .select("name slug active")
      .sort({ name: 1 });

    return success(res, categories, "Categorías obtenidas correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listActiveCategories,
};
