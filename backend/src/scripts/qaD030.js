require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Product = require("../models/Product");
const QuoteRequest = require("../models/QuoteRequest");
const User = require("../models/User");
const { signToken } = require("../utils/jwt");
const { buildQuoteEmailHtml } = require("../services/mail.service");

const API_URL = process.env.QA_API_URL || "http://127.0.0.1:5000/api";
const marker = `qa-d030-${Date.now()}`;
const created = {
  categories: [],
  products: [],
  quotes: [],
  user: null,
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();
  return { response, payload };
}

function toQuoteFormData(body) {
  const form = new FormData();
  Object.entries(body.contact).forEach(([key, value]) => {
    form.append(`contact[${key}]`, String(value));
  });
  body.project.items.forEach((item, itemIndex) => {
    form.append(`project[items][${itemIndex}][category]`, item.category);
    item.products.forEach((productId, productIndex) => {
      form.append(
        `project[items][${itemIndex}][products][${productIndex}]`,
        productId
      );
    });
  });
  body.project.presentations.forEach((value, index) => {
    form.append(`project[presentations][${index}]`, value);
  });
  form.append("project[presentationOther]", body.project.presentationOther);
  form.append("project[formulaSource]", body.project.formulaSource);
  form.append("project[description]", body.project.description);
  form.append("consent[dataProcessing]", "true");
  form.append("consent[privacyPolicy]", "true");
  return form;
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);

  let user = await User.findOne({
    active: true,
    role: { $in: ["superadmin", "admin"] },
  });
  if (!user) {
    user = await User.create({
      name: "QA D-030",
      email: `${marker}@example.test`,
      password: "Temporal1!Seguro",
      role: "superadmin",
      active: true,
    });
    created.user = user._id;
  }
  const token = signToken(user);

  const [categoryA, categoryB] = await Category.create([
    { name: `Categoría A ${marker}`, slug: `${marker}-a`, active: true },
    { name: `Categoría B ${marker}`, slug: `${marker}-b`, active: true },
  ]);
  created.categories.push(categoryA._id, categoryB._id);

  const products = await Product.create(
    ["Uno", "Dos", "Tres"].map((name, index) => ({
      name: `${name} ${marker}`,
      slug: `${marker}-p${index + 1}`,
      category: categoryA._id,
      published: true,
      deleted: false,
    }))
  );
  created.products.push(...products.map((product) => product._id));

  const quoteBody = {
    contact: {
      name: "Contacto QA",
      company: `Empresa ${marker}`,
      email: `${marker}@example.test`,
      phone: "3000000000",
      country: "Colombia",
    },
    project: {
      items: [
        {
          category: String(categoryA._id),
          products: products.map((product) => String(product._id)),
        },
        { category: String(categoryB._id), products: [] },
      ],
      presentations: ["500_ml", "otra"],
      presentationOther: "Botella 750 ml",
      formulaSource: "propia",
      description: "Verificación automatizada de selección múltiple D-030.",
    },
    consent: { dataProcessing: true, privacyPolicy: true },
  };

  const valid = await api("/quotes", {
    method: "POST",
    body: toQuoteFormData(quoteBody),
  });
  assert(valid.response.status === 201, `Creación nueva: ${valid.response.status}`);
  const newQuoteId = valid.payload.data.id;
  created.quotes.push(newQuoteId);

  const oldQuote = await QuoteRequest.create({
    contact: quoteBody.contact,
    project: {
      category: categoryA._id,
      product: products[0]._id,
      presentation: "Frasco legado",
      formulaSource: "estandar_naisad",
      description: "Solicitud histórica de compatibilidad D-030.",
    },
    consent: { dataProcessing: true, privacyPolicy: true },
  });
  created.quotes.push(oldQuote._id);

  const authHeaders = { Authorization: `Bearer ${token}` };
  const detail = await api(`/quotes/${newQuoteId}`, { headers: authHeaders });
  assert(detail.response.status === 200, "No se pudo consultar el detalle nuevo");
  assert(detail.payload.data.project.items.length === 2, "Detalle perdió categorías");
  assert(
    detail.payload.data.project.items[0].products.length === 3,
    "Detalle perdió productos"
  );
  assert(
    detail.payload.data.project.presentations.length === 2,
    "Detalle perdió presentaciones"
  );
  const createdQuote = await QuoteRequest.findById(newQuoteId);
  const emailHtml = buildQuoteEmailHtml(createdQuote, {
    items: [
      {
        categoryName: categoryA.name,
        productNames: products.map((product) => product.name),
      },
      { categoryName: categoryB.name, productNames: [] },
    ],
    presentations: ["500 ml", "Otra: Botella 750 ml"],
  });
  assert(
    emailHtml.includes(categoryA.name) &&
      emailHtml.includes(categoryB.name) &&
      emailHtml.includes(products[2].name) &&
      emailHtml.includes("Botella 750 ml"),
    "Correo de notificación incompleto"
  );

  const legacyDetail = await api(`/quotes/${oldQuote._id}`, {
    headers: authHeaders,
  });
  assert(
    legacyDetail.response.status === 200 &&
      legacyDetail.payload.data.project.category.name === categoryA.name,
    "Detalle legado dejó de poblar categoría singular"
  );

  const list = await api(`/quotes?category=${categoryB._id}`, {
    headers: authHeaders,
  });
  assert(
    list.response.status === 200 &&
      list.payload.data.items.some((item) => String(item._id) === String(newQuoteId)),
    "Filtro por categoría no encontró project.items"
  );

  const csv = await api(`/quotes/export?category=${categoryA._id}`, {
    headers: authHeaders,
  });
  assert(csv.response.status === 200, "No se pudo generar CSV");
  assert(
    csv.payload.includes(categoryA.name) &&
      csv.payload.includes(categoryB.name) &&
      csv.payload.includes("Botella 750 ml"),
    "CSV nuevo incompleto"
  );
  assert(
    csv.payload.includes("Frasco legado"),
    "CSV no aplicó fallback de presentación antigua"
  );

  const invalid = await api("/quotes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...quoteBody,
      contact: {
        ...quoteBody.contact,
        email: `invalid-${marker}@example.test`,
      },
      project: {
        ...quoteBody.project,
        items: [
          {
            category: String(categoryB._id),
            products: [String(products[0]._id)],
          },
        ],
      },
    }),
  });
  assert(
    invalid.response.status === 400 &&
      invalid.payload.message.includes("no pertenece"),
    "Producto de categoría equivocada no fue rechazado con 400"
  );

  const config = await api("/config/presentations");
  assert(
    config.response.status === 200 &&
      config.payload.data.some((item) => item.value === "otra"),
    "Configuración pública de presentaciones inválida"
  );

  console.log(
    "✔ D-030: solicitud múltiple, correo, detalle, filtro, CSV y legado"
  );
  console.log("✔ D-030: pertenencia producto-categoría responde 400");
  console.log("✔ D-030: configuración pública de presentaciones");
}

main()
  .catch((error) => {
    console.error(`✖ D-030: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await QuoteRequest.deleteMany({ _id: { $in: created.quotes } });
    await Product.deleteMany({ _id: { $in: created.products } });
    await Category.deleteMany({ _id: { $in: created.categories } });
    if (created.user) await User.deleteOne({ _id: created.user });
    await mongoose.disconnect();
  });
