require("dotenv").config();
const crypto = require("crypto");
const mongoose = require("mongoose");
const AboutSection = require("../models/AboutSection");
const SiteContent = require("../models/SiteContent");
const { sanitizeHtml } = require("../utils/sanitizeHtml");

function stableId(key) {
  return new mongoose.Types.ObjectId(
    crypto.createHash("sha256").update(`about-section:${key}`).digest("hex").slice(0, 24)
  );
}

function readValue(content, key) {
  return content.get(key)?.value || "";
}

function readImage(content, key) {
  const item = content.get(key);
  return item?.image || item?.value || "";
}

async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI es obligatorio para ejecutar la migración");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const galleryKeys = Array.from(
    { length: 8 },
    (_, index) => `nosotros.galeria.${index + 1}`
  );
  const keys = [
    "nosotros.intro",
    "nosotros.historia",
    "nosotros.mision",
    "nosotros.vision",
    "nosotros.valores",
    "nosotros.infraestructura",
    "nosotros.calidad",
    ...galleryKeys,
  ];
  const legacyItems = await SiteContent.find({ key: { $in: keys } }).lean();
  const content = new Map(legacyItems.map((item) => [item.key, item]));
  const galleryImages = galleryKeys
    .map((key) => readImage(content, key))
    .filter(Boolean);
  const galleryOne = galleryImages[0] || "";
  const galleryTwo = galleryImages[1] || galleryOne;

  const sections = [
    {
      key: "intro",
      title: "Quiénes somos",
      subtitle: "INDUSTRIAS NAISAD",
      content: readValue(content, "nosotros.intro"),
      style: "texto",
    },
    {
      key: "historia",
      title: "Nuestra historia",
      subtitle: "TRAYECTORIA",
      content: readValue(content, "nosotros.historia"),
      style: "texto",
    },
    {
      key: "mision",
      title: "Misión",
      subtitle: "NUESTRO PROPÓSITO",
      content: readValue(content, "nosotros.mision"),
      style: "tarjeta",
    },
    {
      key: "vision",
      title: "Visión",
      subtitle: "HACIA DÓNDE VAMOS",
      content: readValue(content, "nosotros.vision"),
      style: "tarjeta",
    },
    {
      key: "valores",
      title: "Valores",
      subtitle: "LO QUE NOS DEFINE",
      content: readValue(content, "nosotros.valores"),
      style: "tarjeta",
    },
    {
      key: "infraestructura",
      title: "Infraestructura",
      subtitle: "NUESTRA PLANTA",
      content: readValue(content, "nosotros.infraestructura"),
      image: galleryOne,
      style: galleryOne ? "imagen" : "texto",
    },
    {
      key: "calidad",
      title: "Calidad",
      subtitle: "COMPROMISO CON LA EXCELENCIA",
      content: readValue(content, "nosotros.calidad"),
      image: galleryTwo,
      style: galleryTwo ? "imagen" : "texto",
    },
  ];

  let inserted = 0;
  for (const [order, section] of sections.entries()) {
    const result = await AboutSection.updateOne(
      { _id: stableId(section.key) },
      {
        $setOnInsert: {
          title: section.title,
          subtitle: section.subtitle,
          content: sanitizeHtml(section.content),
          image: section.image || "",
          style: section.style,
          order,
          active: true,
          deleted: false,
        },
      },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    inserted += result.upsertedCount || 0;
  }

  console.log(
    `Migración Nosotros completa: ${inserted} secciones creadas, ${
      sections.length - inserted
    } ya existentes.`
  );
}

main()
  .catch((error) => {
    console.error(`Error migrando Nosotros: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
