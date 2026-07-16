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
  const categoryName = escapeBasic(populated.categoryName || "Sin categoría");
  const productName = escapeBasic(populated.productName || "Sin producto seleccionado");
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
    <p><strong>Categoría:</strong> ${categoryName}</p>
    <p><strong>Producto:</strong> ${productName}</p>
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
  const text = [
    "Nueva solicitud de cotización",
    `Empresa: ${quote.contact.company}`,
    `Contacto: ${quote.contact.name}`,
    `Correo: ${quote.contact.email}`,
    `Teléfono: ${quote.contact.phone}`,
    `Categoría: ${populated.categoryName || "Sin categoría"}`,
    `Producto: ${populated.productName || "Sin producto seleccionado"}`,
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
  sendQuoteNotification,
  hasSmtpConfig,
};
