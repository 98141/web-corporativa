require("dotenv").config();
const mongoose = require("mongoose");
const AboutSection = require("../models/AboutSection");
const SiteContent = require("../models/SiteContent");
const User = require("../models/User");
const { signToken } = require("../utils/jwt");

const API_URL = process.env.QA_API_URL || "http://127.0.0.1:5000/api";
const marker = `qa-about-${Date.now()}`;
const createdIds = [];
let createdUserId = null;
let legacyBackup = null;
let token = "";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const payload = await response.json();
  return { response, payload };
}

function authOptions(method, body) {
  return {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  };
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  let user = await User.findOne({
    active: true,
    role: { $in: ["superadmin", "admin"] },
  });
  if (!user) {
    user = await User.create({
      name: "QA Nosotros",
      email: `${marker}@example.test`,
      password: "Temporal1!Seguro",
      role: "superadmin",
      active: true,
    });
    createdUserId = user._id;
  }
  token = signToken(user);

  const legacy = await SiteContent.findOne({ key: "nosotros.intro" }).lean();
  legacyBackup = legacy
    ? { type: legacy.type, value: legacy.value || "", image: legacy.image || "" }
    : null;

  const unsafe =
    '<p>Contenido <strong>seguro</strong></p><script>alert(1)</script><img src=x onerror=alert(2)><iframe src="x"></iframe>';
  const first = await api(
    "/about-sections",
    authOptions("POST", {
      title: `Primera ${marker}`,
      subtitle: "PRUEBA",
      content: unsafe,
      style: "tarjeta",
    })
  );
  assert(first.response.status === 201, "No se pudo crear la primera sección");
  createdIds.push(first.payload.data._id);
  assert(
    first.payload.data.content.includes("<p>") &&
      first.payload.data.content.includes("<strong>") &&
      !/script|onerror|iframe|<img/i.test(first.payload.data.content),
    "AboutSection no eliminó HTML peligroso"
  );

  const second = await api(
    "/about-sections",
    authOptions("POST", {
      title: `Segunda ${marker}`,
      content: "<p>Segunda sección</p>",
      style: "tarjeta",
    })
  );
  assert(second.response.status === 201, "No se pudo crear la segunda sección");
  createdIds.push(second.payload.data._id);

  const moved = await api(
    `/about-sections/${second.payload.data._id}/order`,
    authOptions("PATCH", { direction: "up" })
  );
  assert(moved.response.status === 200, "No se pudo reordenar");

  const all = await api("/about-sections/all", authOptions("GET"));
  const firstIndex = all.payload.data.findIndex(
    (item) => item._id === first.payload.data._id
  );
  const secondIndex = all.payload.data.findIndex(
    (item) => item._id === second.payload.data._id
  );
  assert(secondIndex < firstIndex, "Las flechas no cambiaron el orden");

  const withImage = await api(
    `/about-sections/${first.payload.data._id}`,
    authOptions("PUT", {
      title: first.payload.data.title,
      content: first.payload.data.content,
      image: "/uploads/images/qa-placeholder.jpg",
      style: "tarjeta",
    })
  );
  assert(
    withImage.payload.data.style === "imagen",
    "Una sección con imagen no adoptó style imagen"
  );

  const deactivated = await api(
    `/about-sections/${first.payload.data._id}/active`,
    authOptions("PATCH", { active: false })
  );
  assert(deactivated.response.status === 200, "No se pudo desactivar");
  const publicList = await api("/about-sections");
  assert(
    !publicList.payload.data.some((item) => item._id === first.payload.data._id),
    "GET público incluyó una sección inactiva"
  );

  const typeBypass = await api(
    "/content/nosotros.intro",
    authOptions("PUT", { type: "text", value: unsafe })
  );
  assert(
    typeBypass.response.status === 400,
    "SiteContent permitió cambiar una clave richtext a text"
  );

  const legacyUnsafe = await api(
    "/content/nosotros.intro",
    authOptions("PUT", { type: "richtext", value: unsafe })
  );
  assert(
    legacyUnsafe.response.status === 200 &&
      !/script|onerror|iframe|<img/i.test(legacyUnsafe.payload.data.value),
    "SiteContent richtext no eliminó HTML peligroso"
  );

  for (const id of createdIds) {
    const removed = await api(
      `/about-sections/${id}`,
      authOptions("DELETE")
    );
    assert(removed.response.status === 200, "DELETE lógico falló");
  }
  const deletedCount = await AboutSection.countDocuments({
    _id: { $in: createdIds },
    deleted: true,
    active: false,
  });
  assert(deletedCount === createdIds.length, "DELETE no fue lógico");

  console.log("✔ Nosotros: CRUD, orden, activo y borrado lógico");
  console.log("✔ HTML: AboutSection y SiteContent eliminan contenido peligroso");
  console.log("✔ Estilo automático: una imagen fuerza style imagen");
}

main()
  .catch((error) => {
    console.error(`✖ Nosotros: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (token && legacyBackup) {
      try {
        await api(
          "/content/nosotros.intro",
          authOptions("PUT", legacyBackup)
        );
      } catch {
        console.error("No se pudo restaurar nosotros.intro tras QA");
      }
    } else if (!legacyBackup) {
      await SiteContent.deleteOne({ key: "nosotros.intro" });
    }
    await AboutSection.deleteMany({ _id: { $in: createdIds } });
    if (createdUserId) await User.deleteOne({ _id: createdUserId });
    await mongoose.disconnect();
  });
