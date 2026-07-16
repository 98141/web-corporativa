import api from "./api";

export async function listProductsAllRequest(params = {}, options = {}) {
  const { data } = await api.get("/products/all", { params, ...options });
  return data;
}

export async function createProductRequest(payload) {
  const { data } = await api.post("/products", payload);
  return data;
}

export async function updateProductRequest(id, payload) {
  const { data } = await api.put(`/products/${id}`, payload);
  return data;
}

export async function updateProductPublishRequest(id, published) {
  const { data } = await api.patch(`/products/${id}/publish`, { published });
  return data;
}

export async function updateProductFeatureRequest(id, featured) {
  const { data } = await api.patch(`/products/${id}/feature`, { featured });
  return data;
}

export async function updateProductOrderRequest(id, direction) {
  const { data } = await api.patch(`/products/${id}/order`, { direction });
  return data;
}

export async function deleteProductRequest(id) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}
