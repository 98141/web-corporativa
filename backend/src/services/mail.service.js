const nodemailer = require("nodemailer");
const { escapeBasic } = require("../utils/sanitize");

function hasSmtpConfig() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.MAIL_FROM &&
      process.env.MAIL_ADMIN
  );
}

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });
}

function buildQuoteEmailHtml(quote, populated = {}) {
  const requestedItems = populated.items?.length
    ? populated.items
    : [
        {
          categoryName: populated.categoryName || "Sin categoría",
          productNames: populated.productName ? [populated.productName] : [],
        },
      ];
  const itemsHtml = requestedItems
    .map(
      (item) =>
        `<li><strong>${escapeBasic(item.categoryName)}</strong>: ${escapeBasic(
          item.productNames?.length
            ? item.productNames.join(", ")
            : "Sin producto específico"
        )}</li>`
    )
    .join("");
  const presentations = populated.presentations?.length
    ? populated.presentations
    : quote.project.presentation
      ? [quote.project.presentation]
      : [];
  const formulaLabel =
    quote.project.formulaSource === "propia"
      ? "Fórmula propia"
      : "Fórmula estándar Naisad";
  const panelUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/admin/solicitudes/${quote._id}`;

  return `
    <h2>Nueva solicitud de cotización</h2>
    <p><strong>Empresa:</strong> ${escapeBasic(quote.contact.company)}</p>
    <p><strong>Contacto:</strong> ${escapeBasic(quote.contact.name)}</p>
    <p><strong>Correo:</strong> ${escapeBasic(quote.contact.email)}</p>
    <p><strong>Teléfono:</strong> ${escapeBasic(quote.contact.phone)}</p>
    <p><strong>Productos solicitados:</strong></p>
    <ul>${itemsHtml}</ul>
    <p><strong>Presentaciones:</strong> ${escapeBasic(
      presentations.length ? presentations.join(", ") : "No indicadas"
    )}</p>
    <p><strong>Origen de fórmula:</strong> ${formulaLabel}</p>
    <p><strong>Cantidad estimada:</strong> ${escapeBasic(quote.project.estimatedQty || "No indicada")}</p>
    <p><strong>Descripción:</strong></p>
    <p>${escapeBasic(quote.project.description)}</p>
    <p><a href="${panelUrl}">Ver solicitud en el panel</a></p>
  `;
}

async function sendQuoteNotification(quote, populated = {}) {
  const subject = `Nueva cotización — ${quote.contact.company}`;
  const html = buildQuoteEmailHtml(quote, populated);
  const requestedItems = populated.items?.length
    ? populated.items
    : [
        {
          categoryName: populated.categoryName || "Sin categoría",
          productNames: populated.productName ? [populated.productName] : [],
        },
      ];
  const presentations = populated.presentations?.length
    ? populated.presentations
    : quote.project.presentation
      ? [quote.project.presentation]
      : [];
  const text = [
    "Nueva solicitud de cotización",
    `Empresa: ${quote.contact.company}`,
    `Contacto: ${quote.contact.name}`,
    `Correo: ${quote.contact.email}`,
    `Teléfono: ${quote.contact.phone}`,
    "Productos solicitados:",
    ...requestedItems.map(
      (item) =>
        `- ${item.categoryName}: ${
          item.productNames?.length
            ? item.productNames.join(", ")
            : "Sin producto específico"
        }`
    ),
    `Presentaciones: ${
      presentations.length ? presentations.join(", ") : "No indicadas"
    }`,
    `Origen de fórmula: ${quote.project.formulaSource}`,
    `Cantidad: ${quote.project.estimatedQty || "No indicada"}`,
    `Descripción: ${quote.project.description}`,
    `Panel: ${process.env.CLIENT_URL || "http://localhost:5173"}/admin/solicitudes/${quote._id}`,
  ].join("\n");

  if (!hasSmtpConfig()) {
    console.log("[mail:dev] SMTP no configurado. Correo simulado:");
    console.log({
      to: process.env.MAIL_ADMIN || "(MAIL_ADMIN no definido)",
      subject,
      text,
    });
    return { mailSent: false, reason: "smtp_not_configured" };
  }

  try {
    const transport = createTransport();
    await transport.sendMail({
      from: process.env.MAIL_FROM,
      to: process.env.MAIL_ADMIN,
      subject,
      text,
      html,
    });
    return { mailSent: true };
  } catch (error) {
    console.error("[mail] Error al enviar notificación de cotización:", error.message);
    return { mailSent: false, reason: error.message };
  }
}

module.exports = {
  buildQuoteEmailHtml,
  sendQuoteNotification,
  hasSmtpConfig,
};
