/**
 * Audita explain() de las 3 consultas más frecuentes (Sprint 5).
 * Uso: node src/scripts/explainIndexes.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const { connectDatabase } = require("../config/database");
const Product = require("../models/Product");
const Category = require("../models/Category");
const QuoteRequest = require("../models/QuoteRequest");
const SiteContent = require("../models/SiteContent");

function summarize(explain) {
  const winning =
    explain.queryPlanner?.winningPlan ||
    explain.queryPlanner?.winningPlan?.inputStage ||
    {};
  const stage = winning.stage || winning.inputStage?.stage || "unknown";
  const indexName =
    winning.indexName ||
    winning.inputStage?.indexName ||
    winning.inputStage?.inputStage?.indexName ||
    null;
  const exec = explain.executionStats || {};
  return {
    stage,
    indexName,
    nReturned: exec.nReturned,
    totalDocsExamined: exec.totalDocsExamined,
    executionTimeMillis: exec.executionTimeMillis,
  };
}

async function run() {
  await connectDatabase(process.env.MONGODB_URI);

  const active = await Category.find({ active: true }).select("_id").lean();
  const categoryId = active[0]?._id;

  console.log("\n=== 1) Productos públicos por categoría ===");
  if (categoryId) {
    const productExplain = await Product.find({
      published: true,
      deleted: { $ne: true },
      category: categoryId,
    })
      .sort({ order: 1, name: 1 })
      .explain("executionStats");
    console.log(summarize(productExplain));
  } else {
    console.log("Sin categorías activas — omitido");
  }

  console.log("\n=== 2) Bandeja de solicitudes (status + createdAt) ===");
  const quotesExplain = await QuoteRequest.find({})
    .sort({ createdAt: -1 })
    .limit(20)
    .explain("executionStats");
  console.log(summarize(quotesExplain));

  const quotesByStatus = await QuoteRequest.find({ status: "nueva" })
    .sort({ createdAt: -1 })
    .limit(20)
    .explain("executionStats");
  console.log("Filtro status=nueva:", summarize(quotesByStatus));

  console.log("\n=== 3) SiteContent por prefijo (home.) ===");
  const contentExplain = await SiteContent.find({
    key: new RegExp("^home\\."),
  })
    .sort({ key: 1 })
    .explain("executionStats");
  console.log(summarize(contentExplain));

  console.log("\nÍndices Product:", await Product.collection.indexes());
  console.log("Índices QuoteRequest:", await QuoteRequest.collection.indexes());
  console.log("Índices SiteContent:", await SiteContent.collection.indexes());
}

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
