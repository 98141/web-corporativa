import api from "./api";

export async function listCategoriesRequest(options = {}) {
  const { data } = await api.get("/categories", options);
  return data;
}

export async function listProductsRequest(categorySlug, options = {}) {
  const { data } = await api.get("/products", {
    ...options,
    params: categorySlug ? { category: categorySlug } : undefined,
  });
  return data;
}

export async function createQuoteRequest(formData) {
  const { data } = await api.post("/quotes", formData, {
    skipErrorToast: true,
  });
  return data;
}

export async function getPresentationsRequest(options = {}) {
  const { data } = await api.get("/config/presentations", {
    skipLoading: true,
    ...options,
  });
  return data;
}

export async function listQuotesRequest(params = {}) {
  const { data } = await api.get("/quotes", { params });
  return data;
}

export async function getQuoteStatsRequest(options = {}) {
  const { data } = await api.get("/quotes/stats", options);
  return data;
}

export async function getQuoteByIdRequest(id) {
  const { data } = await api.get(`/quotes/${id}`);
  return data;
}

export async function updateQuoteStatusRequest(id, status, comment) {
  const { data } = await api.patch(`/quotes/${id}/status`, { status, comment });
  return data;
}

export async function addQuoteNoteRequest(id, text) {
  const { data } = await api.post(`/quotes/${id}/notes`, { text });
  return data;
}

export async function assignQuoteRequest(id, userId) {
  const { data } = await api.patch(`/quotes/${id}/assign`, { userId });
  return data;
}

export async function exportQuotesRequest(params = {}) {
  const response = await api.get("/quotes/export", {
    params,
    responseType: "blob",
  });
  return response;
}

export function getQuoteAttachmentUrl(id, index) {
  const base = import.meta.env.VITE_API_URL;
  return `${base}/quotes/${id}/attachments/${index}`;
}

export async function downloadQuoteAttachmentRequest(id, index, filename) {
  const response = await api.get(`/quotes/${id}/attachments/${index}`, {
    responseType: "blob",
  });

  const blobUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename || `adjunto-${index + 1}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export async function viewQuoteAttachmentRequest(id, index) {
  const response = await api.get(
    `/quotes/${id}/attachments/${index}/view`,
    {
      responseType: "blob",
      skipLoading: true,
    }
  );
  return response.data;
}
