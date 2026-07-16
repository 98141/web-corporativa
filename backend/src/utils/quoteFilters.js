const Product = require("../models/Product");
const QuoteRequest = require("../models/QuoteRequest");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function buildQuoteListFilter(query = {}) {
  const filter = {};

  if (query.status) {
    const status = String(query.status).trim();
    if (QuoteRequest.STATUS_VALUES.includes(status)) {
      filter.status = status;
    }
  }

  if (query.assignedTo) {
    filter.assignedTo = String(query.assignedTo).trim();
  }

  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) {
      const fromDate = new Date(query.from);
      if (!Number.isNaN(fromDate.getTime())) {
        filter.createdAt.$gte = fromDate;
      }
    }
    if (query.to) {
      const toDate = new Date(query.to);
      if (!Number.isNaN(toDate.getTime())) {
        toDate.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = toDate;
      }
    }
    if (Object.keys(filter.createdAt).length === 0) {
      delete filter.createdAt;
    }
  }

  const search = String(query.search || "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    const matchingProducts = await Product.find({ name: regex }).select("_id");
    const productIds = matchingProducts.map((item) => item._id);

    filter.$or = [
      { "contact.name": regex },
      { "contact.company": regex },
      ...(productIds.length ? [{ "project.product": { $in: productIds } }] : []),
    ];
  }

  return filter;
}

function parsePagination(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

module.exports = {
  buildQuoteListFilter,
  parsePagination,
  escapeRegex,
};
