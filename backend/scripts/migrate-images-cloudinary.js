/**
 * Migración de imágenes locales (/uploads/images) → Cloudinary.
 * Idempotente: omite URLs que ya son de Cloudinary.
 * NO borra archivos locales (limpieza manual tras verificar).
 *
 *   cd backend && npm run migrate:cloudinary
 */
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const mongoose = require("mongoose");
const {
  configureCloudinary,
  hasCloudinaryEnv,
  uploadImageBuffer,
  deliveryUrl,
} = require("../src/config/cloudinary");
const {
  isCloudinaryUrl,
  isLocalUploadsUrl,
} = require("../src/utils/cloudinaryPublicId");
const { UPLOAD_DIR } = require("../src/middlewares/imageUpload");

const Product = require("../src/models/Product");
const Category = require("../src/models/Category");
const Service = require("../src/models/Service");
const SiteContent = require("../src/models/SiteContent");
const Testimonial = require("../src/models/Testimonial");
const ProcessStep = require("../src/models/ProcessStep");
const AboutSection = require("../src/models/AboutSection");

const report = {
  migrated: [],
  failed: [],
  omitted: [],
};

function localFilenameFromUrl(url) {
  const clean = String(url).split("?")[0];
  const match = clean.match(/\/uploads\/images\/([^/]+)$/i);
  return match ? match[1] : null;
}

function resolveLocalPath(url) {
  const filename = localFilenameFromUrl(url);
  if (!filename || filename.includes("..")) {
    return null;
  }
  return path.join(UPLOAD_DIR, filename);
}

async function migrateOneUrl(url) {
  if (!url || typeof url !== "string") {
    return url;
  }

  if (isCloudinaryUrl(url)) {
    report.omitted.push({ url, reason: "ya es Cloudinary" });
    return url;
  }

  if (!isLocalUploadsUrl(url)) {
    report.omitted.push({ url, reason: "no es /uploads/images" });
    return url;
  }

  const filePath = resolveLocalPath(url);
  if (!filePath || !fs.existsSync(filePath)) {
    report.failed.push({ url, reason: `archivo local no encontrado: ${filePath}` });
    return url;
  }

  try {
    const buffer = await fs.promises.readFile(filePath);
    const randomId = crypto.randomBytes(16).toString("hex");
    const result = await uploadImageBuffer(buffer, randomId);
    const newUrl = deliveryUrl(result.public_id, 1600);
    report.migrated.push({
      from: url,
      to: newUrl,
      publicId: result.public_id,
    });
    return newUrl;
  } catch (error) {
    report.failed.push({
      url,
      reason: error.message || String(error),
    });
    return url;
  }
}

async function migrateStringField(doc, field) {
  const current = doc[field];
  if (!current) {
    return false;
  }
  const next = await migrateOneUrl(current);
  if (next !== current) {
    doc[field] = next;
    return true;
  }
  return false;
}

async function migrateArrayField(doc, field) {
  const arr = doc[field];
  if (!Array.isArray(arr) || !arr.length) {
    return false;
  }
  let changed = false;
  const next = [];
  for (const item of arr) {
    const migrated = await migrateOneUrl(item);
    if (migrated !== item) {
      changed = true;
    }
    next.push(migrated);
  }
  if (changed) {
    doc[field] = next;
  }
  return changed;
}

async function main() {
  if (!hasCloudinaryEnv()) {
    console.error(
      "Faltan CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET. Configure .env antes de migrar."
    );
    process.exit(1);
  }

  configureCloudinary();

  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/naisad";
  await mongoose.connect(uri);
  console.log("MongoDB conectado. Iniciando migración…\n");

  const products = await Product.find({});
  for (const doc of products) {
    const changed = await migrateArrayField(doc, "images");
    if (changed) {
      await doc.save();
    }
  }

  const categories = await Category.find({});
  for (const doc of categories) {
    if (await migrateStringField(doc, "image")) {
      await doc.save();
    }
  }

  const services = await Service.find({});
  for (const doc of services) {
    const changed = await migrateArrayField(doc, "images");
    if (changed) {
      await doc.save();
    }
  }

  const contents = await SiteContent.find({});
  for (const doc of contents) {
    if (await migrateStringField(doc, "image")) {
      await doc.save();
    }
    // Algunas claves image guardan la ruta en `value`
    if (doc.type === "image" && doc.value && isLocalUploadsUrl(doc.value)) {
      const next = await migrateOneUrl(doc.value);
      if (next !== doc.value) {
        doc.value = next;
        await doc.save();
      }
    }
  }

  const testimonials = await Testimonial.find({});
  for (const doc of testimonials) {
    if (await migrateStringField(doc, "logo")) {
      await doc.save();
    }
  }

  const steps = await ProcessStep.find({});
  for (const doc of steps) {
    if (await migrateStringField(doc, "image")) {
      await doc.save();
    }
  }

  const aboutSections = await AboutSection.find({
    deleted: { $ne: true },
  });
  for (const doc of aboutSections) {
    if (await migrateStringField(doc, "image")) {
      await doc.save();
    }
  }

  console.log("=== REPORTE migrate:cloudinary ===");
  console.log(`Migrados: ${report.migrated.length}`);
  console.log(`Fallidos: ${report.failed.length}`);
  console.log(`Omitidos: ${report.omitted.length}`);
  if (report.migrated.length) {
    console.log("\nMigrados:");
    report.migrated.forEach((item) =>
      console.log(`  ${item.from} → ${item.to}`)
    );
  }
  if (report.failed.length) {
    console.log("\nFallidos:");
    report.failed.forEach((item) =>
      console.log(`  ${item.url} — ${item.reason}`)
    );
  }

  console.log(
    "\nArchivos locales NO eliminados. Verifique el sitio y limpie uploads/images a mano."
  );

  await mongoose.disconnect();
  process.exit(report.failed.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
