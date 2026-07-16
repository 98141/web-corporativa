require("dotenv").config();

const mongoose = require("mongoose");
const { connectDatabase } = require("../config/database");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Service = require("../models/Service");

const GENERIC_SHORT_DESC =
  "Producto de maquila Naisad. Solicite cotización para presentaciones y personalización.";

const CATALOG = [
  {
    name: "Cuidado del hogar",
    slug: "cuidado-del-hogar",
    description:
      "Productos de limpieza e higiene para el hogar fabricados bajo maquila para marcas privadas.",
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
    description:
      "Línea de detergentes, suavizantes y tratamientos para el cuidado de las prendas.",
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
    description:
      "Productos de higiene y cuidado personal listos para fabricar con la marca del cliente.",
    products: [
      { name: "Shampoo", slug: "shampoo" },
      { name: "Acondicionador", slug: "acondicionador" },
      { name: "Jabón líquido corporal", slug: "jabon-liquido-corporal" },
      { name: "Crema hidratante", slug: "crema-hidratante" },
      { name: "Gel antibacterial", slug: "gel-antibacterial" },
    ],
  },
];

const SERVICES = [
  {
    name: "Maquila",
    slug: "maquila",
    description:
      "Fabricamos su producto en nuestra planta con procesos estandarizados, trazabilidad y control de calidad.",
    order: 1,
  },
  {
    name: "Marca privada",
    slug: "marca-privada",
    description:
      "Desarrollamos y producimos su línea bajo marca privada, alineada a su identidad comercial.",
    order: 2,
  },
  {
    name: "Envasado y etiquetado",
    slug: "envasado-y-etiquetado",
    description:
      "Envasamos y etiquetamos con su marca, presentaciones y requerimientos de empaque.",
    order: 3,
  },
  {
    name: "Personalización de producto",
    slug: "personalizacion-de-producto",
    description:
      "Ajustamos presentación, fragancia, color y empaque según las necesidades de su marca.",
    order: 4,
  },
  {
    name: "Asesoría de producto y empaque",
    slug: "asesoria-de-producto-y-empaque",
    description:
      "Acompañamos la definición del producto, la presentación y el empaque antes de fabricar.",
    order: 5,
  },
];

async function upsertCategory(categoryData, order) {
  let category = await Category.findOne({ slug: categoryData.slug });

  if (!category) {
    category = await Category.create({
      name: categoryData.name,
      slug: categoryData.slug,
      description: categoryData.description,
      order,
      active: true,
    });
    console.log(`Categoría creada: ${category.slug}`);
    return category;
  }

  let changed = false;

  if (!category.description) {
    category.description = categoryData.description;
    changed = true;
  }

  if (category.name !== categoryData.name) {
    category.name = categoryData.name;
    changed = true;
  }

  if (typeof category.order !== "number") {
    category.order = order;
    changed = true;
  }

  if (changed) {
    await category.save();
    console.log(`Categoría actualizada: ${category.slug}`);
  } else {
    console.log(`Categoría existente: ${category.slug}`);
  }

  return category;
}

async function upsertProduct(productData, categoryId) {
  let product = await Product.findOne({ slug: productData.slug });

  if (!product) {
    product = await Product.create({
      name: productData.name,
      slug: productData.slug,
      category: categoryId,
      shortDesc: GENERIC_SHORT_DESC,
      published: true,
    });
    console.log(`  Producto creado: ${product.slug}`);
    return product;
  }

  let changed = false;

  if (!product.shortDesc) {
    product.shortDesc = GENERIC_SHORT_DESC;
    changed = true;
  }

  if (String(product.category) !== String(categoryId)) {
    product.category = categoryId;
    changed = true;
  }

  if (changed) {
    await product.save();
    console.log(`  Producto actualizado: ${product.slug}`);
  } else {
    console.log(`  Producto existente: ${product.slug}`);
  }

  return product;
}

async function upsertService(serviceData) {
  let service = await Service.findOne({ slug: serviceData.slug });

  if (!service) {
    service = await Service.create({
      name: serviceData.name,
      slug: serviceData.slug,
      description: serviceData.description,
      order: serviceData.order,
      published: true,
    });
    console.log(`Servicio creado: ${service.slug}`);
    return service;
  }

  let changed = false;

  if (!service.description) {
    service.description = serviceData.description;
    changed = true;
  }

  if (service.order !== serviceData.order) {
    service.order = serviceData.order;
    changed = true;
  }

  if (changed) {
    await service.save();
    console.log(`Servicio actualizado: ${service.slug}`);
  } else {
    console.log(`Servicio existente: ${service.slug}`);
  }

  return service;
}

async function seedCatalog() {
  await connectDatabase(process.env.MONGODB_URI);

  for (let index = 0; index < CATALOG.length; index += 1) {
    const categoryData = CATALOG[index];
    const category = await upsertCategory(categoryData, index + 1);

    for (const productData of categoryData.products) {
      await upsertProduct(productData, category._id);
    }
  }

  for (const serviceData of SERVICES) {
    await upsertService(serviceData);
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
