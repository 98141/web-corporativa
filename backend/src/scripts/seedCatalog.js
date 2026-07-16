require("dotenv").config();

const mongoose = require("mongoose");
const { connectDatabase } = require("../config/database");
const Category = require("../models/Category");
const Product = require("../models/Product");

const CATALOG = [
  {
    name: "Cuidado del hogar",
    slug: "cuidado-del-hogar",
    products: [
      { name: "Limpiapisos", slug: "limpiapisos" },
      { name: "Desinfectante multiusos", slug: "desinfectante-multiusos" },
      { name: "Ambientador", slug: "ambientador" },
      { name: "Limpiavidrios", slug: "limpiavidrios" },
      { name: "Jabón para pisos", slug: "jabon-para-pisos" },
    ],
  },
  {
    name: "Cuidado de la ropa",
    slug: "cuidado-de-la-ropa",
    products: [
      { name: "Detergente líquido", slug: "detergente-liquido" },
      { name: "Detergente en polvo", slug: "detergente-en-polvo" },
      { name: "Suavizante", slug: "suavizante" },
      { name: "Quitamanchas", slug: "quitamanchas" },
      { name: "Jabón para ropa delicada", slug: "jabon-ropa-delicada" },
    ],
  },
  {
    name: "Cuidado personal",
    slug: "cuidado-personal",
    products: [
      { name: "Shampoo", slug: "shampoo" },
      { name: "Acondicionador", slug: "acondicionador" },
      { name: "Jabón líquido corporal", slug: "jabon-liquido-corporal" },
      { name: "Crema hidratante", slug: "crema-hidratante" },
      { name: "Gel antibacterial", slug: "gel-antibacterial" },
    ],
  },
];

async function seedCatalog() {
  await connectDatabase(process.env.MONGODB_URI);

  for (const categoryData of CATALOG) {
    let category = await Category.findOne({ slug: categoryData.slug });

    if (!category) {
      category = await Category.create({
        name: categoryData.name,
        slug: categoryData.slug,
        active: true,
      });
      console.log(`Categoría creada: ${category.slug}`);
    } else {
      console.log(`Categoría existente: ${category.slug}`);
    }

    for (const productData of categoryData.products) {
      const existing = await Product.findOne({ slug: productData.slug });

      if (existing) {
        console.log(`  Producto existente: ${productData.slug}`);
        continue;
      }

      await Product.create({
        name: productData.name,
        slug: productData.slug,
        category: category._id,
        published: true,
      });
      console.log(`  Producto creado: ${productData.slug}`);
    }
  }

  console.log("Seed de catálogo finalizado.");
}

seedCatalog()
  .catch((error) => {
    console.error("Error en seed:catalog:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
