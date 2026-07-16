/**
 * Utilidades D-017: errores accionables en formularios.
 */

export function getErrorPayload(error) {
  return error?.response?.data || null;
}

export function getErrorFields(error) {
  const fields = getErrorPayload(error)?.data?.fields;
  if (!fields || typeof fields !== "object") {
    return null;
  }
  return fields;
}

export function hasFieldErrors(error) {
  const fields = getErrorFields(error);
  return Boolean(fields && Object.keys(fields).length > 0);
}

export function isNetworkError(error) {
  if (!error) {
    return false;
  }

  if (!error.response) {
    const code = error.code || "";
    const message = String(error.message || "").toLowerCase();
    return (
      code === "ERR_NETWORK" ||
      code === "ECONNABORTED" ||
      code === "ETIMEDOUT" ||
      message.includes("network") ||
      message.includes("timeout")
    );
  }

  return false;
}

export const NETWORK_ERROR_MESSAGE =
  "No hay conexión con el servidor. Verifica tu internet e intenta de nuevo.";

/**
 * Aplica data.fields al estado de errores del formulario y enfoca el primero.
 * @returns {boolean} true si había fields
 */
export function applyServerFieldErrors(error, setErrors, focusFirstError, fieldOrder) {
  const fields = getErrorFields(error);
  if (!fields) {
    return false;
  }

  setErrors((current) => ({ ...current, ...fields }));

  if (typeof focusFirstError === "function") {
    focusFirstError(fields, fieldOrder);
  }

  return true;
}

export function focusFirstFieldError(errors, fieldOrder, fieldRefs) {
  if (!errors || !fieldRefs) {
    return;
  }

  const keys = Array.isArray(fieldOrder)
    ? fieldOrder.filter((key) => errors[key])
    : Object.keys(errors);

  const firstKey = keys[0];
  if (!firstKey) {
    return;
  }

  const node = fieldRefs.current?.[firstKey];
  if (!node) {
    return;
  }

  if (
    typeof node.focus === "function" &&
    node.tagName !== "FIELDSET" &&
    node.tagName !== "LABEL" &&
    node.tagName !== "DIV"
  ) {
    node.focus();
    return;
  }

  node.querySelector?.("input, select, textarea, button")?.focus();
}

export function formatFileSizeMb(bytes) {
  return (Number(bytes) / (1024 * 1024)).toFixed(1);
}
