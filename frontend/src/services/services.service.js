import api from "./api";

export async function listServicesAllRequest(options = {}) {
  const { data } = await api.get("/services/all", options);
  return data;
}

export async function createServiceRequest(payload) {
  const { data } = await api.post("/services", payload);
  return data;
}

export async function updateServiceRequest(id, payload) {
  const { data } = await api.put(`/services/${id}`, payload);
  return data;
}

export async function updateServiceOrderRequest(id, direction) {
  const { data } = await api.patch(`/services/${id}/order`, { direction });
  return data;
}

export async function updateServicePublishRequest(id, published) {
  const { data } = await api.patch(`/services/${id}/publish`, { published });
  return data;
}

export async function deleteServiceRequest(id) {
  const { data } = await api.delete(`/services/${id}`);
  return data;
}
