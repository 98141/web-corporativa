import api from "./api";

export async function listCategoriesAllRequest(options = {}) {
  const { data } = await api.get("/categories/all", options);
  return data;
}

export async function createCategoryRequest(payload) {
  const { data } = await api.post("/categories", payload);
  return data;
}

export async function updateCategoryRequest(id, payload) {
  const { data } = await api.put(`/categories/${id}`, payload);
  return data;
}

export async function updateCategoryOrderRequest(id, direction) {
  const { data } = await api.patch(`/categories/${id}/order`, { direction });
  return data;
}

export async function updateCategoryActiveRequest(id, active) {
  const { data } = await api.patch(`/categories/${id}/active`, { active });
  return data;
}
