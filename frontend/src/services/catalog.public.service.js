import api from "./api";

export async function listPublicCategoriesRequest(options = {}) {
  const { data } = await api.get("/categories", {
    skipLoading: true,
    ...options,
  });
  return data;
}

export async function listPublicProductsRequest(params = {}, options = {}) {
  const { data } = await api.get("/products", {
    params,
    skipLoading: true,
    ...options,
  });
  return data;
}

export async function getPublicProductBySlugRequest(slug, options = {}) {
  const { data } = await api.get(`/products/slug/${slug}`, {
    skipLoading: true,
    ...options,
  });
  return data;
}

export async function listPublicServicesRequest(params = {}, options = {}) {
  const { data } = await api.get("/services", {
    params,
    skipLoading: true,
    ...options,
  });
  return data;
}

export async function getPublicServiceBySlugRequest(slug, options = {}) {
  const { data } = await api.get(`/services/slug/${slug}`, {
    skipLoading: true,
    ...options,
  });
  return data;
}
