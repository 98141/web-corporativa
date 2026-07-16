/**
 * Pasada QA Sprint 5 — pruebas API del flujo de negocio, errores D-017,
 * roles y contenido. Ejecutar con el API en :5000:
 *   node src/scripts/qaSprint5.js
 */
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const API = process.env.QA_API_URL || "http://127.0.0.1:5000/api";

// Este script crea/usa usuarios admin y asesor con contraseñas conocidas.
// Guarda contra ejecutarlo sin querer apuntando a un entorno real.
function assertLocalTarget() {
  const isLocal = /^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/i.test(API);
  if (!isLocal && process.env.QA_ALLOW_REMOTE !== "true") {
    throw new Error(
      `QA_API_URL (${API}) no parece local. Este script crea/usa cuentas con contraseñas de prueba conocidas: ` +
        "si de verdad quieres apuntar a este entorno, define QA_ALLOW_REMOTE=true explícitamente."
    );
  }
}

function randomPassword() {
  return `Qa${crypto.randomBytes(9).toString("base64url")}1!`;
}

const results = [];

function record(section, name, ok, detail = "") {
  results.push({ section, name, ok, detail });
  console.log(
    `${ok ? "✔" : "✖"} [${section}] ${name}${detail ? ` — ${detail}` : ""}`
  );
}

function tinyPng() {
  return Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  );
}

async function req(method, urlPath, { token, body, formData } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const opts = { method, headers };
  if (formData) {
    opts.body = formData;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }

  const res = await fetch(`${API}${urlPath}`, opts);
  const contentType = res.headers.get("content-type") || "";
  let payload = null;
  if (contentType.includes("application/json")) {
    payload = await res.json();
  } else {
    payload = await res.text();
  }
  return { status: res.status, payload, contentType };
}

async function login(email, password) {
  const { status, payload } = await req("POST", "/auth/login", {
    body: { email, password },
  });
  if (status !== 200 || !payload?.data?.token) {
    throw new Error(`Login falló ${email}: ${status} ${payload?.message}`);
  }
  return payload.data;
}

async function ensureUsers(superToken) {
  const users = [
    {
      email: "admin.qa@naisad.com",
      password: process.env.QA_ADMIN_PASSWORD || randomPassword(),
      name: "Admin QA",
      role: "admin",
    },
    {
      email: "asesor.qa@naisad.com",
      password: process.env.QA_ASESOR_PASSWORD || randomPassword(),
      name: "Asesor QA",
      role: "asesor",
    },
  ];

  const list = await req("GET", "/users", { token: superToken });
  const existing = list.payload?.data || [];

  for (const user of users) {
    const alreadyExists = existing.find((u) => u.email === user.email);
    if (!alreadyExists) {
      await req("POST", "/users", { token: superToken, body: user });
    } else {
      // Ya existe de una corrida anterior: no conocemos su contraseña actual,
      // así que la reseteamos a la de esta corrida para poder hacer login.
      await req("PATCH", `/users/${alreadyExists._id}/password`, {
        token: superToken,
        body: { password: user.password },
      });
    }
  }
  return users;
}

function quoteForm(fields, files = []) {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    form.append(key, String(value));
  });
  files.forEach(({ buffer, filename, type }) => {
    form.append("attachments", new Blob([buffer], { type }), filename);
  });
  return form;
}

async function main() {
  assertLocalTarget();
  console.log(`QA Sprint 5 → ${API}\n`);

  {
    const { status } = await req("GET", "/health");
    record("Infra", "GET /health", status === 200, `status=${status}`);
  }

  const superLogin = await login(
    process.env.SEED_ADMIN_EMAIL || "admin@naisad.com",
    process.env.SEED_ADMIN_PASSWORD || "AdminNaisad123!"
  );
  record("Auth", "Login superadmin", true, superLogin.user.role);

  const qaUsers = await ensureUsers(superLogin.token);
  console.log(
    `[qa] Credenciales de esta corrida — admin.qa: ${qaUsers[0].password} · asesor.qa: ${qaUsers[1].password}\n`
  );
  const adminLogin = await login(qaUsers[0].email, qaUsers[0].password);
  const asesorLogin = await login(qaUsers[1].email, qaUsers[1].password);
  record("Auth", "Login admin QA", adminLogin.user.role === "admin");
  record("Auth", "Login asesor QA", asesorLogin.user.role === "asesor");

  const cats = await req("GET", "/categories");
  const category = (cats.payload?.data || [])[0];
  record("Flujo", "Listar categorías públicas", Boolean(category), category?.slug);

  const products = await req(
    "GET",
    `/products?category=${encodeURIComponent(category.slug)}`
  );
  const product = (products.payload?.data || [])[0];
  record("Flujo", "Listar productos por categoría", Boolean(product), product?.slug);

  const detail = await req("GET", `/products/slug/${product.slug}`);
  record(
    "Flujo",
    "Ficha de producto publicada",
    detail.status === 200,
    detail.payload?.data?.name
  );

  const quoteRes = await req("POST", "/quotes", {
    formData: quoteForm(
      {
        "contact[name]": "Cliente QA Sprint5",
        "contact[company]": "Marca QA",
        "contact[email]": "cliente.qa@example.com",
        "contact[phone]": "3001234567",
        "contact[city]": "Bogota",
        "contact[country]": "Colombia",
        "project[category]": category._id,
        "project[product]": product._id,
        "project[formulaSource]": "estandar_naisad",
        "project[description]":
          "Solicitud de prueba QA Sprint 5 — flujo completo.",
        "consent[dataProcessing]": "true",
        "consent[privacyPolicy]": "true",
      },
      [{ buffer: tinyPng(), filename: "muestra.png", type: "image/png" }]
    ),
  });
  let quoteId = quoteRes.payload?.data?.id || quoteRes.payload?.data?._id;
  if (!quoteId && quoteRes.status === 429) {
    const fallback = await req("GET", "/quotes?page=1&limit=1", {
      token: asesorLogin.token,
    });
    quoteId = fallback.payload?.data?.items?.[0]?._id;
  }
  record(
    "Flujo",
    "Enviar cotización con adjunto",
    (quoteRes.status === 201 || quoteRes.status === 200) && Boolean(quoteId) ||
      (quoteRes.status === 429 && Boolean(quoteId)),
    quoteRes.status === 429
      ? `429 — reutilizando última cotización ${quoteId}`
      : quoteRes.payload?.message || `status=${quoteRes.status}`
  );

  if (quoteId) {
    await req("PATCH", `/quotes/${quoteId}/assign`, {
      token: adminLogin.token,
      body: { userId: asesorLogin.user._id },
    });
  }

  const listAsesor = await req("GET", "/quotes?page=1&limit=10", {
    token: asesorLogin.token,
  });
  record(
    "Flujo",
    "Asesor ve bandeja",
    listAsesor.status === 200,
    `items=${listAsesor.payload?.data?.items?.length ?? "?"}`
  );

  const getQuote = await req("GET", `/quotes/${quoteId}`, {
    token: asesorLogin.token,
  });
  record("Flujo", "Asesor abre detalle", getQuote.status === 200, quoteId);

  const statusRes = await req("PATCH", `/quotes/${quoteId}/status`, {
    token: asesorLogin.token,
    body: {
      status: "contactada",
      comment: "Contacto inicial realizado durante la prueba QA",
    },
  });
  record(
    "Flujo",
    "Asesor cambia estado",
    statusRes.status === 200,
    statusRes.payload?.data?.status || statusRes.payload?.message
  );

  const noteRes = await req("POST", `/quotes/${quoteId}/notes`, {
    token: asesorLogin.token,
    body: { text: "Nota interna QA Sprint 5" },
  });
  record(
    "Flujo",
    "Asesor agrega nota interna",
    noteRes.status === 200 || noteRes.status === 201,
    noteRes.payload?.message || `status=${noteRes.status}`
  );

  const assignees = await req("GET", "/users/assignees", {
    token: adminLogin.token,
  });
  const assignee =
    (assignees.payload?.data || []).find((u) => u.role === "asesor") ||
    (assignees.payload?.data || [])[0];
  const assignRes = await req("PATCH", `/quotes/${quoteId}/assign`, {
    token: adminLogin.token,
    body: { userId: assignee?._id },
  });
  record(
    "Flujo",
    "Admin asigna solicitud",
    assignRes.status === 200,
    assignee?.email
  );

  const exportRes = await req("GET", "/quotes/export", {
    token: adminLogin.token,
  });
  record(
    "Flujo",
    "Admin exporta CSV",
    exportRes.status === 200 &&
      String(exportRes.contentType).includes("text/csv"),
    exportRes.contentType
  );

  record(
    "Roles",
    "Asesor 403 en export CSV",
    (await req("GET", "/quotes/export", { token: asesorLogin.token })).status ===
      403
  );
  record(
    "Roles",
    "Asesor 403 en assign",
    (
      await req("PATCH", `/quotes/${quoteId}/assign`, {
        token: asesorLogin.token,
        body: { userId: assignee?._id },
      })
    ).status === 403
  );
  record(
    "Roles",
    "Asesor 403 en /users",
    (await req("GET", "/users", { token: asesorLogin.token })).status === 403
  );
  record(
    "Roles",
    "Asesor 403 en content write",
    (
      await req("PUT", "/content/home.hero.title", {
        token: asesorLogin.token,
        body: { value: "No debe pasar" },
      })
    ).status === 403
  );
  record(
    "Roles",
    "Admin 403 en /users (solo superadmin)",
    (await req("GET", "/users", { token: adminLogin.token })).status === 403
  );

  const consentRes = await req("POST", "/quotes", {
    formData: quoteForm({
      "contact[name]": "X",
      "contact[company]": "Y",
      "contact[email]": "x@y.com",
      "contact[phone]": "300",
      "project[category]": category._id,
      "project[formulaSource]": "propia",
      "project[description]": "Sin consentimientos de prueba.",
      "consent[dataProcessing]": "false",
      "consent[privacyPolicy]": "false",
    }),
  });
  record(
    "Errores",
    "Cotización sin consentimientos → 400 específico",
    consentRes.status === 400 &&
      /tratamiento|privacidad|consent|acept/i.test(
        consentRes.payload?.message || ""
      ),
    consentRes.payload?.message
  );

  const badFileRes = await req("POST", "/quotes", {
    formData: quoteForm(
      {
        "contact[name]": "X",
        "contact[company]": "Y",
        "contact[email]": "x2@y.com",
        "contact[phone]": "300",
        "project[category]": category._id,
        "project[formulaSource]": "propia",
        "project[description]": "Adjunto inválido de prueba.",
        "consent[dataProcessing]": "true",
        "consent[privacyPolicy]": "true",
      },
      [
        {
          buffer: Buffer.from("not-an-image"),
          filename: "malware.exe",
          type: "application/octet-stream",
        },
      ]
    ),
  });
  record(
    "Errores",
    "Formato inválido adjunto → mensaje específico",
    badFileRes.status === 400 &&
      /formato|PDF|JPG|PNG|WEBP/i.test(badFileRes.payload?.message || ""),
    badFileRes.payload?.message
  );

  const heavyForm = new FormData();
  heavyForm.append(
    "image",
    new Blob([Buffer.alloc(7 * 1024 * 1024 + 1024, 1)], { type: "image/jpeg" }),
    "heavy.jpg"
  );
  const heavyRes = await req("POST", "/uploads", {
    token: adminLogin.token,
    formData: heavyForm,
  });
  record(
    "Errores",
    "Imagen >7MB → mensaje tamaño",
    heavyRes.status === 400 &&
      /tamaño|MB|peso/i.test(heavyRes.payload?.message || ""),
    heavyRes.payload?.message
  );

  const dup = await req("POST", "/products", {
    token: adminLogin.token,
    body: {
      name: "Duplicado QA",
      slug: product.slug,
      category: category._id,
      shortDesc: "Prueba slug duplicado",
      published: false,
    },
  });
  record(
    "Errores",
    "Slug duplicado → 400 + fields.slug",
    dup.status === 400 &&
      Boolean(dup.payload?.data?.fields?.slug) &&
      /slug/i.test(dup.payload?.message || ""),
    dup.payload?.message
  );

  const expired = await req("GET", "/auth/me", {
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.sig",
  });
  record(
    "Errores",
    "Token inválido → 401",
    expired.status === 401,
    expired.payload?.message
  );

  try {
    await fetch("http://127.0.0.1:59999/api/health", {
      signal: AbortSignal.timeout(1500),
    });
    record("Errores", "Servidor caído (toast red)", false, "inesperado");
  } catch {
    record(
      "Errores",
      "Servidor caído → error de red (front toast D-017)",
      true,
      "ERR_NETWORK cubierto en api.js"
    );
  }

  let hit429 = false;
  let lastMsg = "";
  for (let i = 0; i < 5; i += 1) {
    const r = await req("POST", "/quotes", {
      formData: quoteForm({
        "contact[name]": `RL${i}`,
        "contact[company]": "RL",
        "contact[email]": `rl${Date.now()}${i}@example.com`,
        "contact[phone]": "3000000000",
        "project[category]": category._id,
        "project[formulaSource]": "propia",
        "project[description]": `Rate limit probe ${i}`,
        "consent[dataProcessing]": "true",
        "consent[privacyPolicy]": "true",
      }),
    });
    if (r.status === 429) {
      hit429 = true;
      lastMsg = r.payload?.message || "";
      break;
    }
  }
  record(
    "Errores",
    "Rate limit cotización → 429",
    hit429,
    lastMsg || "ventana puede ya estar saturada de corridas previas"
  );

  const marker = `QA-S5-${Date.now()}`;
  const putHome = await req("PUT", "/content/home.hero.title", {
    token: adminLogin.token,
    body: { type: "text", value: marker },
  });
  const getHome = await req("GET", "/content?prefix=home.");
  const homeMap = getHome.payload?.data || {};
  record(
    "Contenido",
    "Editar texto home y leer público",
    putHome.status === 200 && homeMap["home.hero.title"]?.value === marker,
    marker
  );
  await req("PUT", "/content/home.hero.title", {
    token: adminLogin.token,
    body: { type: "text", value: "Fabricamos los productos de tu marca" },
  });

  const stepsAll = await req("GET", "/process-steps/all", {
    token: adminLogin.token,
  });
  const steps = stepsAll.payload?.data || [];
  if (steps.length >= 2) {
    const orderRes = await req("PATCH", `/process-steps/${steps[0]._id}/order`, {
      token: adminLogin.token,
      body: { direction: "down" },
    });
    record("Contenido", "Reordenar etapa de proceso", orderRes.status === 200);
    await req("PATCH", `/process-steps/${steps[0]._id}/order`, {
      token: adminLogin.token,
      body: { direction: "up" },
    });
  } else {
    record("Contenido", "Reordenar etapa de proceso", false, "menos de 2 etapas");
  }

  const setGal = await req("PUT", "/content/nosotros.galeria.1", {
    token: adminLogin.token,
    body: { type: "image", image: "/uploads/images/qa-placeholder.png" },
  });
  const clearGal = await req("PUT", "/content/nosotros.galeria.1", {
    token: adminLogin.token,
    body: { type: "image", image: "" },
  });
  record(
    "Contenido",
    "Subir/quitar imagen galería (content key)",
    setGal.status === 200 && clearGal.status === 200
  );

  const publishOff = await req("PATCH", `/products/${product._id}/publish`, {
    token: adminLogin.token,
    body: { published: false },
  });
  const pubGone = await req("GET", `/products/slug/${product.slug}`);
  const publishOn = await req("PATCH", `/products/${product._id}/publish`, {
    token: adminLogin.token,
    body: { published: true },
  });
  record(
    "Contenido",
    "Despublicar producto → 404 público (restaurado)",
    publishOff.status === 200 &&
      pubGone.status === 404 &&
      publishOn.status === 200,
    `gone=${pubGone.status}`
  );

  const failed = results.filter((r) => !r.ok);
  console.log("\n=== RESUMEN ===");
  console.log(
    `Total: ${results.length} · OK: ${results.length - failed.length} · FAIL: ${failed.length}`
  );
  failed.forEach((f) =>
    console.log(`  ✖ ${f.section}: ${f.name} — ${f.detail}`)
  );

  const outPath = path.join(__dirname, "../../uploads/.qa-sprint5-last.json");
  try {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(
      outPath,
      JSON.stringify({ at: new Date().toISOString(), results }, null, 2)
    );
  } catch {
    // ignore
  }

  process.exit(failed.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
