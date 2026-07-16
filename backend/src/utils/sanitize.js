function escapeBasic(value) {
  if (typeof value !== "string") {
    return value;
  }

  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeString(value, { maxLength, escape = false } = {}) {
  if (value === undefined || value === null) {
    return value;
  }

  let next = String(value).trim().replace(/\0/g, "");

  if (escape) {
    next = escapeBasic(next);
  }

  if (typeof maxLength === "number") {
    next = next.slice(0, maxLength);
  }

  return next;
}

function parseBoolean(value) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "1") return true;
    if (normalized === "false" || normalized === "0") return false;
  }

  return value;
}

module.exports = {
  escapeBasic,
  sanitizeString,
  parseBoolean,
};
