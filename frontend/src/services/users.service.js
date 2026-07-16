import api from "./api";

export async function listUsersRequest() {
  const { data } = await api.get("/users");
  return data;
}

export async function listAssigneesRequest(options = {}) {
  const { data } = await api.get("/users/assignees", options);
  return data;
}

export async function createUserRequest(payload) {
  const { data } = await api.post("/users", payload);
  return data;
}

export async function updateUserRequest(id, payload) {
  const { data } = await api.put(`/users/${id}`, payload);
  return data;
}

export async function updatePasswordRequest(id, password) {
  const { data } = await api.patch(`/users/${id}/password`, { password });
  return data;
}

export async function toggleUserActiveRequest(id, active) {
  const { data } = await api.patch(`/users/${id}/active`, { active });
  return data;
}
