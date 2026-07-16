import api from "./api";

export async function listContentRequest(prefix = "", options = {}) {
  const { data } = await api.get("/content", {
    params: prefix ? { prefix } : undefined,
    ...options,
  });
  return data;
}

export async function listPublicProcessStepsRequest(options = {}) {
  const { data } = await api.get("/process-steps", {
    skipLoading: true,
    ...options,
  });
  return data;
}

export async function listPublicTestimonialsRequest(options = {}) {
  const { data } = await api.get("/testimonials", {
    skipLoading: true,
    ...options,
  });
  return data;
}

export async function listPublicFaqsRequest(options = {}) {
  const { data } = await api.get("/faqs", {
    skipLoading: true,
    ...options,
  });
  return data;
}

export async function upsertContentRequest(key, payload) {
  const { data } = await api.put(`/content/${encodeURIComponent(key)}`, payload);
  return data;
}

export async function listProcessStepsAllRequest(options = {}) {
  const { data } = await api.get("/process-steps/all", options);
  return data;
}

export async function createProcessStepRequest(payload) {
  const { data } = await api.post("/process-steps", payload);
  return data;
}

export async function updateProcessStepRequest(id, payload) {
  const { data } = await api.put(`/process-steps/${id}`, payload);
  return data;
}

export async function updateProcessStepOrderRequest(id, direction) {
  const { data } = await api.patch(`/process-steps/${id}/order`, { direction });
  return data;
}

export async function updateProcessStepActiveRequest(id, active) {
  const { data } = await api.patch(`/process-steps/${id}/active`, { active });
  return data;
}

export async function listFaqsAllRequest(options = {}) {
  const { data } = await api.get("/faqs/all", options);
  return data;
}

export async function createFaqRequest(payload) {
  const { data } = await api.post("/faqs", payload);
  return data;
}

export async function updateFaqRequest(id, payload) {
  const { data } = await api.put(`/faqs/${id}`, payload);
  return data;
}

export async function updateFaqPublishRequest(id, published) {
  const { data } = await api.patch(`/faqs/${id}/publish`, { published });
  return data;
}

export async function updateFaqOrderRequest(id, direction) {
  const { data } = await api.patch(`/faqs/${id}/order`, { direction });
  return data;
}

export async function deleteFaqRequest(id) {
  const { data } = await api.delete(`/faqs/${id}`);
  return data;
}

export async function listTestimonialsAllRequest(options = {}) {
  const { data } = await api.get("/testimonials/all", options);
  return data;
}

export async function createTestimonialRequest(payload) {
  const { data } = await api.post("/testimonials", payload);
  return data;
}

export async function updateTestimonialRequest(id, payload) {
  const { data } = await api.put(`/testimonials/${id}`, payload);
  return data;
}

export async function updateTestimonialPublishRequest(id, published) {
  const { data } = await api.patch(`/testimonials/${id}/publish`, {
    published,
  });
  return data;
}

export async function updateTestimonialOrderRequest(id, direction) {
  const { data } = await api.patch(`/testimonials/${id}/order`, { direction });
  return data;
}

export async function deleteTestimonialRequest(id) {
  const { data } = await api.delete(`/testimonials/${id}`);
  return data;
}

export async function getContactInfoRequest(options = {}) {
  const { data } = await api.get("/contact-info", options);
  return data;
}

export async function updateContactInfoRequest(payload) {
  const { data } = await api.put("/contact-info", payload);
  return data;
}
