import api from "./api";

export async function listPublicAboutSectionsRequest(options = {}) {
  const { data } = await api.get("/about-sections", {
    skipLoading: true,
    ...options,
  });
  return data;
}

export async function listAboutSectionsAllRequest(options = {}) {
  const { data } = await api.get("/about-sections/all", options);
  return data;
}

export async function createAboutSectionRequest(payload) {
  const { data } = await api.post("/about-sections", payload);
  return data;
}

export async function updateAboutSectionRequest(id, payload) {
  const { data } = await api.put(`/about-sections/${id}`, payload);
  return data;
}

export async function updateAboutSectionOrderRequest(id, direction) {
  const { data } = await api.patch(`/about-sections/${id}/order`, {
    direction,
  });
  return data;
}

export async function updateAboutSectionActiveRequest(id, active) {
  const { data } = await api.patch(`/about-sections/${id}/active`, { active });
  return data;
}

export async function deleteAboutSectionRequest(id) {
  const { data } = await api.delete(`/about-sections/${id}`);
  return data;
}
