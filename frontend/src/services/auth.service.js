import api from "./api";

export async function loginRequest(email, password) {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}

export async function meRequest(options = {}) {
  const { data } = await api.get("/auth/me", options);
  return data;
}

export async function updateOwnPasswordRequest(currentPassword, newPassword) {
  const { data } = await api.patch("/auth/me/password", {
    currentPassword,
    newPassword,
  });
  return data;
}

export async function updateOwnAvatarRequest(file) {
  const formData = new FormData();
  formData.append("avatar", file);
  const { data } = await api.patch("/auth/me/avatar", formData);
  return data;
}

export async function removeOwnAvatarRequest() {
  const { data } = await api.patch("/auth/me/avatar", { remove: true });
  return data;
}
